import {
	ArrowLeft01Icon,
	ArrowRight01Icon,
	Cancel01Icon,
	MinusSignIcon,
	PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SURAH_DATA } from "@/lib/surah-data";

interface MushafPanelProps {
	open: boolean;
	onClose: () => void;
	onSelect: (
		surah: string,
		ayatAwal: number,
		ayatAkhir: number,
		endSurah?: string,
		endAyat?: number,
	) => void;
	mode: "input" | "read";
	initialSurah?: string;
	initialAyat?: number;
	/** Hide the panel's own close button when a dialog already provides one. */
	hideClose?: boolean;
}

interface AyahRef {
	surah: number;
	ayat: number;
}

const TOTAL_PAGES = 604;
const SVG_BASE = "https://api.islamic.app/v1/mushaf/page";
const ZOOM_MIN = 60;
const ZOOM_MAX = 200;
const ZOOM_STEP = 20;
const SWIPE_MIN_PX = 60;

// First page of each juz in the 604-page Madinah mushaf.
const JUZ_START_PAGES = [
	1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322,
	342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];

function clampPage(p: number): number {
	return Math.min(TOTAL_PAGES, Math.max(1, p));
}

function juzForPage(page: number): number {
	let juz = 1;
	JUZ_START_PAGES.forEach((start, i) => {
		if (start <= page) juz = i + 1;
	});
	return juz;
}

function surahNamesForPage(page: number): string {
	const names = SURAH_DATA.filter(
		(s) => s.pageStart <= page && s.pageEnd >= page,
	).map((s) => s.name);
	return names.join(", ");
}

function surahNumberToName(n: number): string {
	return SURAH_DATA.find((s) => s.number === n)?.name ?? `Surah ${n}`;
}

function parseAyahKey(key: string): AyahRef | null {
	const [surah, ayat] = key.split(":").map(Number);
	if (!surah || !ayat) return null;
	return { surah, ayat };
}

function ayahOrder(a: AyahRef): number {
	return a.surah * 1000 + a.ayat;
}

function svgUrl(page: number): string {
	return `${SVG_BASE}/${page}.svg?font=uthmani&theme=light&width=720`;
}

export function MushafPanel({
	open,
	onClose,
	onSelect,
	mode,
	hideClose = false,
}: MushafPanelProps) {
	const [page, setPage] = useState(1);
	const [pageDraft, setPageDraft] = useState("1");
	const [svgHtml, setSvgHtml] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [retryToken, setRetryToken] = useState(0);
	const [startKey, setStartKey] = useState<string | null>(null);
	const [endKey, setEndKey] = useState<string | null>(null);
	const [zoom, setZoom] = useState(100);
	const pageRef = useRef<HTMLDivElement>(null);
	const cacheRef = useRef<Map<number, string>>(new Map());
	const touchRef = useRef<{ x: number; y: number } | null>(null);
	const isInput = mode === "input";

	const goTo = useCallback((p: number) => setPage(clampPage(p)), []);

	useEffect(() => {
		setPageDraft(String(page));
	}, [page]);

	useEffect(() => {
		if (open) {
			setStartKey(null);
			setEndKey(null);
		}
	}, [open]);

	// Load current page, then warm the cache for both neighbours so flipping feels instant.
	useEffect(() => {
		if (!open) return;
		let cancelled = false;
		const cache = cacheRef.current;

		const prefetch = (p: number) => {
			if (p < 1 || p > TOTAL_PAGES || cache.has(p)) return;
			fetch(svgUrl(p))
				.then((r) => (r.ok ? r.text() : null))
				.then((svg) => {
					if (svg) cache.set(p, svg);
				})
				.catch(() => {});
		};

		const cached = cache.get(page);
		if (cached) {
			setSvgHtml(cached);
			setError(null);
			setLoading(false);
			prefetch(page + 1);
			prefetch(page - 1);
			return;
		}

		setLoading(true);
		setError(null);
		fetch(svgUrl(page))
			.then((r) => {
				if (!r.ok) throw new Error(`HTTP ${r.status}`);
				return r.text();
			})
			.then((svg) => {
				cache.set(page, svg);
				if (cancelled) return;
				setSvgHtml(svg);
				prefetch(page + 1);
				prefetch(page - 1);
			})
			.catch(() => {
				if (!cancelled) setError(`Halaman ${page} gagal dimuat.`);
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, [open, page, retryToken]);

	// Paint the selection onto the SVG. Styling lives in styles.css (.mushaf-page).
	useEffect(() => {
		const root = pageRef.current;
		if (!root || !svgHtml) return;
		const start = startKey ? parseAyahKey(startKey) : null;
		const end = endKey ? parseAyahKey(endKey) : null;
		const lo = start && end ? Math.min(ayahOrder(start), ayahOrder(end)) : null;
		const hi = start && end ? Math.max(ayahOrder(start), ayahOrder(end)) : null;

		for (const tspan of root.querySelectorAll("tspan[data-ayah]")) {
			const ref = parseAyahKey(tspan.getAttribute("data-ayah") ?? "");
			const n = ref ? ayahOrder(ref) : -1;
			const selected =
				lo !== null && hi !== null
					? n >= lo && n <= hi
					: start !== null && n === ayahOrder(start);
			if (selected) tspan.setAttribute("data-ayah-selected", "");
			else tspan.removeAttribute("data-ayah-selected");
		}
	}, [startKey, endKey, svgHtml]);

	// One ayah can span several tspans/lines — hover lights up all of them together.
	const setHover = useCallback((key: string | null) => {
		const root = pageRef.current;
		if (!root) return;
		for (const el of root.querySelectorAll("[data-ayah-hover]")) {
			el.removeAttribute("data-ayah-hover");
		}
		if (!key) return;
		for (const el of root.querySelectorAll(
			`tspan[data-ayah="${CSS.escape(key)}"]`,
		)) {
			el.setAttribute("data-ayah-hover", "");
		}
	}, []);

	const ayahKeyFromEvent = (e: React.SyntheticEvent): string | null => {
		const tspan = (e.target as Element).closest?.("tspan[data-ayah]");
		return tspan?.getAttribute("data-ayah") ?? null;
	};

	const handlePageClick = (e: React.MouseEvent) => {
		if (!isInput) return;
		const key = ayahKeyFromEvent(e);
		if (!key) return;
		if (!startKey || endKey) {
			setStartKey(key);
			setEndKey(null);
		} else if (key === startKey) {
			setStartKey(null);
		} else {
			setEndKey(key);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		// Mushaf reads right-to-left: the next page sits to the left.
		if (e.key === "ArrowLeft") goTo(page + 1);
		else if (e.key === "ArrowRight") goTo(page - 1);
		else if (e.key === "Escape") onClose();
	};

	const handleTouchStart = (e: React.TouchEvent) => {
		const t = e.touches[0];
		touchRef.current = t ? { x: t.clientX, y: t.clientY } : null;
	};

	const handleTouchEnd = (e: React.TouchEvent) => {
		const start = touchRef.current;
		const t = e.changedTouches[0];
		touchRef.current = null;
		if (!start || !t || zoom > 100) return;
		const dx = t.clientX - start.x;
		const dy = t.clientY - start.y;
		if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
		goTo(dx > 0 ? page + 1 : page - 1);
	};

	const commitPageDraft = () => {
		const p = Number(pageDraft);
		if (Number.isInteger(p) && p >= 1 && p <= TOTAL_PAGES) goTo(p);
		else setPageDraft(String(page));
	};

	const selection = useMemo(() => {
		const a = startKey ? parseAyahKey(startKey) : null;
		const b = endKey ? parseAyahKey(endKey) : null;
		if (!a || !b) return null;
		const [first, last] = ayahOrder(a) <= ayahOrder(b) ? [a, b] : [b, a];
		const sameSurah = first.surah === last.surah;
		const label = sameSurah
			? `${surahNumberToName(first.surah)} ${first.ayat}–${last.ayat}`
			: `${surahNumberToName(first.surah)} ${first.ayat} – ${surahNumberToName(last.surah)} ${last.ayat}`;
		return {
			first,
			last,
			sameSurah,
			label,
			count: sameSurah ? last.ayat - first.ayat + 1 : null,
		};
	}, [startKey, endKey]);

	const startLabel = useMemo(() => {
		const a = startKey ? parseAyahKey(startKey) : null;
		return a ? `${surahNumberToName(a.surah)} ${a.ayat}` : null;
	}, [startKey]);

	const handleUse = () => {
		if (!selection) return;
		const endSurah = selection.sameSurah
			? undefined
			: surahNumberToName(selection.last.surah);
		onSelect(
			surahNumberToName(selection.first.surah),
			selection.first.ayat,
			selection.last.ayat,
			endSurah,
			endSurah ? selection.last.ayat : undefined,
		);
	};

	const clearSelection = () => {
		setStartKey(null);
		setEndKey(null);
	};

	if (!open) return null;

	const juz = juzForPage(page);
	const surahNames = surahNamesForPage(page);
	const iconBtn =
		"inline-flex size-11 shrink-0 items-center justify-center rounded-[0.625rem] sm:size-9 text-foreground transition-colors hover:bg-accent active:scale-95 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25";
	const selectCls =
		"h-11 min-w-0 rounded-[0.5rem] border border-border sm:h-8 bg-background px-2 text-[0.8125rem] text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25";

	return (
		<section
			aria-label="Mushaf Al-Quran"
			className="mt-3 flex flex-col overflow-hidden rounded-[1rem] border bg-card"
		>
			{/* Page header: next is on the left, as in a printed mushaf */}
			<header className="flex items-center gap-1 border-b px-2 py-2">
				<button
					type="button"
					onClick={() => goTo(page + 1)}
					disabled={page >= TOTAL_PAGES}
					className={iconBtn}
					aria-label="Halaman berikutnya"
					title="Halaman berikutnya (←)"
				>
					<HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
				</button>

				<div className="flex min-w-0 flex-1 flex-col items-center leading-tight">
					<span className="max-w-full truncate text-[0.9375rem] font-semibold">
						{surahNames || " "}
					</span>
					<span className="flex items-center gap-1 text-[0.75rem] text-muted-foreground tabular-nums">
						Juz {juz} · Hal.
						<input
							type="text"
							inputMode="numeric"
							aria-label={`Nomor halaman, 1 sampai ${TOTAL_PAGES}`}
							value={pageDraft}
							onChange={(e) => setPageDraft(e.target.value.replace(/\D/g, ""))}
							onFocus={(e) => e.target.select()}
							onBlur={commitPageDraft}
							onKeyDown={(e) => {
								if (e.key === "Enter") e.currentTarget.blur();
								if (e.key === "Escape") {
									setPageDraft(String(page));
									e.currentTarget.blur();
								}
							}}
							className="-my-2.5 h-11 min-w-11 w-[4.5ch] rounded-[0.375rem] bg-transparent text-center sm:my-0 sm:h-auto sm:w-[3.25ch] font-semibold text-foreground underline decoration-dotted decoration-muted-foreground/60 underline-offset-2 hover:bg-accent focus:bg-background focus:no-underline focus:outline-none focus:ring-2 focus:ring-primary/40"
						/>
						/ {TOTAL_PAGES}
					</span>
				</div>

				<button
					type="button"
					onClick={() => goTo(page - 1)}
					disabled={page <= 1}
					className={iconBtn}
					aria-label="Halaman sebelumnya"
					title="Halaman sebelumnya (→)"
				>
					<HugeiconsIcon icon={ArrowRight01Icon} className="size-5" />
				</button>

				{!hideClose && (
					<>
						<span className="mx-0.5 h-6 w-px bg-border" aria-hidden="true" />

						<button
							type="button"
							onClick={onClose}
							className={iconBtn}
							aria-label="Tutup mushaf"
							title="Tutup (Esc)"
						>
							<HugeiconsIcon icon={Cancel01Icon} className="size-4.5" />
						</button>
					</>
				)}
			</header>

			{/* Jump + zoom */}
			<div className="flex items-center gap-1.5 border-b bg-muted/40 px-2 py-1.5">
				<select
					aria-label="Lompat ke surah"
					value=""
					onChange={(e) => {
						const s = SURAH_DATA.find((x) => x.number === Number(e.target.value));
						if (s) goTo(s.pageStart);
					}}
					className={`${selectCls} flex-1`}
				>
					<option value="">Surah…</option>
					{SURAH_DATA.map((s) => (
						<option key={s.number} value={s.number}>
							{s.number}. {s.name}
						</option>
					))}
				</select>
				<select
					aria-label="Lompat ke juz"
					value={juz}
					onChange={(e) => goTo(JUZ_START_PAGES[Number(e.target.value) - 1] ?? 1)}
					className={`${selectCls} w-[5.5rem]`}
				>
					{JUZ_START_PAGES.map((_, i) => (
						<option key={i + 1} value={i + 1}>
							Juz {i + 1}
						</option>
					))}
				</select>
				<div
					className="flex items-center rounded-[0.5rem] border border-border bg-background"
					role="group"
					aria-label="Ukuran teks"
				>
					<button
						type="button"
						onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))}
						disabled={zoom <= ZOOM_MIN}
						className="inline-flex size-11 items-center justify-center rounded-l-[0.5rem] hover:bg-accent disabled:opacity-30 sm:size-8"
						aria-label="Perkecil"
					>
						<HugeiconsIcon icon={MinusSignIcon} className="size-3.5" />
					</button>
					<button
						type="button"
						onClick={() => setZoom(100)}
						className="h-11 w-12 text-[0.75rem] tabular-nums text-muted-foreground hover:text-foreground sm:h-8 sm:w-11"
						title="Kembalikan ke 100%"
					>
						{zoom}%
					</button>
					<button
						type="button"
						onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))}
						disabled={zoom >= ZOOM_MAX}
						className="inline-flex size-11 items-center justify-center rounded-r-[0.5rem] hover:bg-accent disabled:opacity-30 sm:size-8"
						aria-label="Perbesar"
					>
						<HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
					</button>
				</div>
			</div>

			{/* Page */}
			<div
				role="region"
				aria-label={`Halaman ${page}${isInput ? ". Ketuk ayat untuk memilih." : ""}`}
				aria-busy={loading}
				tabIndex={0}
				onKeyDown={handleKeyDown}
				onTouchStart={handleTouchStart}
				onTouchEnd={handleTouchEnd}
				className="relative max-h-[70dvh] overflow-auto bg-[#faf7f0] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary/25"
			>
				{error ? (
					<div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
						<p className="text-[0.9375rem] text-[#1c1208]">{error}</p>
						<p className="text-[0.8125rem] text-[#6b5f4b]">
							Periksa koneksi internet, lalu coba lagi.
						</p>
						<Button size="sm" onClick={() => setRetryToken((t) => t + 1)}>
							Coba lagi
						</Button>
					</div>
				) : !svgHtml ? (
					<div className="flex aspect-square items-center justify-center text-[0.8125rem] text-[#6b5f4b]">
						Memuat halaman {page}…
					</div>
				) : (
					<div
						ref={pageRef}
						onClick={handlePageClick}
						onMouseOver={(e) => isInput && setHover(ayahKeyFromEvent(e))}
						onMouseLeave={() => setHover(null)}
						data-interactive={isInput || undefined}
						// biome-ignore lint/security/noDangerouslySetInnerHtml: SVG comes from api.islamic.app, rendered server-side
						dangerouslySetInnerHTML={{ __html: svgHtml }}
						style={{ width: `${zoom}%` }}
						className={`mushaf-page mx-auto transition-opacity duration-150 ${loading ? "opacity-40" : ""}`}
					/>
				)}
			</div>

			{/* Selection flow (input mode only) */}
			{isInput && (
				<footer
					className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-3 py-2.5"
					aria-live="polite"
				>
					<div className="w-full min-w-0 sm:w-auto sm:flex-1">
						{selection ? (
							<>
								<p className="truncate text-[0.9375rem] font-semibold">
									{selection.label}
								</p>
								<p className="text-[0.75rem] text-muted-foreground">
									{selection.count !== null
										? `${selection.count} ayat dipilih`
										: "Lintas surah"}
								</p>
							</>
						) : startLabel ? (
							<>
								<p className="truncate text-[0.9375rem] font-semibold">
									Mulai dari {startLabel}
								</p>
								<p className="text-[0.75rem] text-muted-foreground">
									Ketuk ayat terakhir — boleh di halaman lain
								</p>
							</>
						) : (
							<>
								<p className="text-[0.9375rem] font-medium">
									Ketuk ayat pertama
								</p>
								<p className="text-[0.75rem] text-muted-foreground">
									Lalu ketuk ayat terakhir untuk menandai rentang setoran
								</p>
							</>
						)}
					</div>
					<div className="flex w-full shrink-0 gap-2 sm:w-auto">
						{startKey && (
							<Button size="sm" variant="ghost" onClick={clearSelection}>
								Ulangi
							</Button>
						)}
						<Button
							size="sm"
							onClick={handleUse}
							disabled={!selection}
							className="flex-1 sm:flex-none"
						>
							Gunakan rentang ini
						</Button>
					</div>
				</footer>
			)}
		</section>
	);
}

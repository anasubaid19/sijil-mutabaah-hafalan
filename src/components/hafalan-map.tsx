import { useMemo, useState } from "react";
import { MushafMapSvg } from "@/components/mushaf-map-svg";
import { Button } from "@/components/ui/button";
import {
	buildHafalanMap,
	type MapRecord,
	type PageEntry,
	type PageStatus,
	summarizeMap,
} from "@/lib/hafalan-map";
import { juzAtFraction, type MapGeometry } from "@/lib/map-geometry";
import type { AyatRange } from "@/lib/murajaah-stats";
import { TOTAL_JUZ } from "@/lib/mushaf-pages";

type Props = {
	records: readonly MapRecord[];
	juzAwal: readonly number[];
	today: string;
	/** When given, a selected page can be sent to the review form. */
	onPick?: (surahName: string, range: AyatRange) => void;
};

const GEOMETRY: MapGeometry = {
	width: 700,
	cellHeight: 11,
	gapX: 4,
	gapY: 3,
	radius: 2,
};

const STATUS_LABEL: Record<PageStatus, string> = {
	done: "Hafal",
	partial: "Sebagian",
	review: "Perlu diulang",
	today: "Setoran hari ini",
	empty: "Belum dihafal",
};

const MAP_COLOR: Record<PageStatus, string> = {
	empty: "fill-(--map-empty) stroke-(--map-empty)",
	partial: "fill-(--map-partial) stroke-(--map-partial)",
	done: "fill-primary stroke-primary",
	review: "fill-system-orange stroke-system-orange",
	today: "fill-system-green stroke-system-green",
};

const CELL_COLOR: Record<PageStatus, string> = {
	empty: "bg-(--map-empty) text-foreground/70",
	partial: "bg-(--map-partial) text-foreground",
	done: "bg-primary text-primary-foreground",
	review: "bg-system-orange text-black",
	today: "bg-system-green text-black",
};

const LEGEND_ORDER: readonly PageStatus[] = [
	"done",
	"partial",
	"review",
	"today",
	"empty",
];

const JUZ_LABELS = Array.from({ length: TOTAL_JUZ }, (_, i) => TOTAL_JUZ - i);

/** Opens on the juz that matters most: today's, then one to review, then the newest. */
function initialJuz(entries: readonly PageEntry[]): number {
	const find = (status: PageStatus) => entries.find((e) => e.status === status);
	return (
		find("today") ??
		find("review") ??
		find("partial") ??
		find("done") ??
		entries[0]
	).juz;
}

function segmentLabel({ name, start, end }: PageEntry["segments"][number]) {
	return `${name} ${start === end ? start : `${start}–${end}`}`;
}

function formatDate(date: string): string {
	return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

export function HafalanMap({ records, juzAwal, today, onPick }: Props) {
	const entries = useMemo(
		() => buildHafalanMap(records, juzAwal, today),
		[records, juzAwal, today],
	);
	const summary = summarizeMap(entries);
	const [chosenJuz, setChosenJuz] = useState<number | null>(null);
	const [chosenPage, setChosenPage] = useState<number | null>(null);

	const juz = chosenJuz ?? initialJuz(entries);
	const pages = entries.filter((e) => e.juz === juz);
	const selected = pages.find((e) => e.page === chosenPage) ?? null;

	function selectJuz(next: number) {
		setChosenJuz(next);
		setChosenPage(null);
	}

	function handleMapClick(event: React.MouseEvent<HTMLDivElement>) {
		const box = event.currentTarget.getBoundingClientRect();
		selectJuz(juzAtFraction((event.clientX - box.left) / box.width));
	}

	return (
		<div className="space-y-4 [--map-empty:var(--secondary)] [--map-partial:color-mix(in_srgb,var(--primary)_38%,var(--card))]">
			<div>
				<div
					aria-hidden="true"
					className="mb-1 grid grid-cols-30 text-center text-[0.6875rem] tabular-nums text-foreground/70"
				>
					{JUZ_LABELS.map((label) => (
						<span
							key={label}
							className={`flex justify-center ${
								label === juz
									? "font-bold text-foreground"
									: (label === 1 || label % 5 === 0) &&
											Math.abs(label - juz) > 1
										? ""
										: "invisible sm:visible"
							}`}
						>
							{label}
						</span>
					))}
				</div>
				{/* Pointer shortcut only; the select below does the same for keyboard and screen readers. */}
				<div onClick={handleMapClick} className="cursor-pointer">
					<MushafMapSvg
						geometry={GEOMETRY}
						colors={MAP_COLOR}
						statusOf={(page) => entries[page - 1].status}
						className="block h-auto w-full"
					/>
				</div>
			</div>

			<ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-foreground/70">
				{LEGEND_ORDER.map((status) => (
					<li key={status} className="flex items-center gap-1.5">
						<span
							aria-hidden="true"
							className={`h-3 w-4 rounded-[3px] ${CELL_COLOR[status]}`}
						/>
						{STATUS_LABEL[status]}{" "}
						<span className="font-semibold tabular-nums text-foreground">
							{summary[status]}
						</span>
					</li>
				))}
			</ul>

			<div className="space-y-3">
				<label className="flex items-center gap-3 text-sm font-medium">
					Lihat juz
					<select
						value={juz}
						onChange={(e) => selectJuz(Number(e.target.value))}
						className="h-11 rounded-xl border border-transparent bg-secondary px-3.5 text-[1rem] text-foreground outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20"
					>
						{[...JUZ_LABELS].reverse().map((n) => (
							<option key={n} value={n}>
								Juz {n}
							</option>
						))}
					</select>
				</label>

				{/* Right to left, like turning mushaf pages. */}
				<div dir="rtl" className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
					{pages.map((entry) => (
						<button
							key={entry.page}
							type="button"
							aria-pressed={entry.page === chosenPage}
							aria-label={`Halaman ${entry.page}, ${STATUS_LABEL[entry.status]}`}
							onClick={() => setChosenPage(entry.page)}
							className={`min-h-11 rounded-lg text-sm font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-card ${CELL_COLOR[entry.status]}`}
						>
							{entry.page}
						</button>
					))}
				</div>

				<div aria-live="polite" className="text-sm">
					{selected ? (
						<PageDetail entry={selected} onPick={onPick} />
					) : (
						<p className="text-foreground/70">
							Ketuk nomor halaman untuk melihat surah dan nilai terakhirnya.
						</p>
					)}
				</div>
			</div>
		</div>
	);
}

function PageDetail({
	entry,
	onPick,
}: {
	entry: PageEntry;
	onPick: Props["onPick"];
}) {
	const { focus } = entry;
	const history = entry.lastDate
		? `Terakhir disetorkan ${formatDate(entry.lastDate)}, nilai ${entry.lastGrade}.`
		: entry.status === "done"
			? "Dihafal sebelum memakai Sijil."
			: "Belum ada setoran di halaman ini.";

	return (
		<div className="space-y-2">
			<p className="font-semibold">
				Halaman {entry.page}: {STATUS_LABEL[entry.status]}
			</p>
			<p className="text-foreground/70">
				{entry.segments.map(segmentLabel).join(", ")}. {history}
			</p>
			{onPick && focus && (
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="min-h-11"
					onClick={() => onPick(focus.name, [focus.start, focus.end])}
				>
					Isi formulir: {segmentLabel(focus)}
				</Button>
			)}
		</div>
	);
}

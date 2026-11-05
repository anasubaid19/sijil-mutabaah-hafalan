import {
	BookOpen,
	BookOpen01Icon,
	CalendarCheck,
	Clock,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { MushafPanel } from "@/components/mushaf-panel";
import { PageHeader } from "@/components/layout/page-header";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { GettingStarted } from "@/components/getting-started";
import { Button, buttonVariants } from "@/components/ui/button";
import { calcProgress, getSurahName } from "@/lib/progress";
import { cn, localDateString } from "@/lib/utils";

interface Siswa {
	id: string;
	nama: string;
	hafalan: number;
	target: number;
	mulaiHafalan?: string | null;
	metodeProgress?: string;
}

interface Setoran {
	id: string;
	siswaId: string;
	type: string;
	tanggal: string;
	surah: number;
	surahAkhir?: number | null;
	lintas?: boolean;
	ayatAwal: number;
	ayatAkhir: number;
	status: string;
	isMutqin?: boolean;
}

interface Presensi {
	id: string;
	siswaId: string;
	tanggal: string;
	status: string;
}

type IconSvgObject = IconSvgElement;

const PRESENSI_STATUSES = ["Hadir", "Izin", "Sakit", "Alpha"] as const;
type PresensiStatus = (typeof PRESENSI_STATUSES)[number];

const CHIP_COLORS: Record<PresensiStatus, string> = {
	Hadir:
		"bg-system-green/15 text-system-green ring-system-green/30",
	Izin: "bg-system-blue/15 text-system-blue ring-system-blue/30",
	Sakit: "bg-system-orange/15 text-system-orange ring-system-orange/30",
	Alpha: "bg-system-red/15 text-system-red ring-system-red/30",
};

const CHIP_ACTIVE: Record<PresensiStatus, string> = {
	Hadir: "ring-2 ring-system-green bg-system-green/25",
	Izin: "ring-2 ring-system-blue bg-system-blue/25",
	Sakit: "ring-2 ring-system-orange bg-system-orange/25",
	Alpha: "ring-2 ring-system-red bg-system-red/25",
};

const STATUS_COLORS: Record<string, string> = {
	Lancar: "bg-system-green/15 text-system-green",
	"Mulai Lancar": "bg-system-orange/15 text-system-orange",
	"Tidak Lancar": "bg-system-red/15 text-system-red",
};

export const Route = createFileRoute("/_authed/dashboard")({
	validateSearch: (
		search: Record<string, unknown>,
	): { view?: "sudah-setor" | "belum-setor" } => {
		if (search.view === "sudah-setor" || search.view === "belum-setor") {
			return { view: search.view };
		}
		return {};
	},
	component: DashboardPage,
});

const QUEUE_LIMIT = 6;

function todayStr() {
	return localDateString();
}

function DashboardPage() {
	const { view } = Route.useSearch();
	const [siswaList, setSiswaList] = useState<Siswa[]>([]);
	const [setoranList, setSetoranList] = useState<Setoran[]>([]);
	const [presensiList, setPresensiList] = useState<Presensi[]>([]);
	const [loading, setLoading] = useState(true);
	const [mushafOpen, setMushafOpen] = useState(false);
	const [chartType, setChartType] = useState<"bar" | "line">("bar");
	const [chartRange, setChartRange] = useState<"week" | "month">("week");
	const [resetOpen, setResetOpen] = useState(false);
	const [showAllQueue, setShowAllQueue] = useState(false);
	const [announce, setAnnounce] = useState("");
	const [isMobile, setIsMobile] = useState(
		typeof window !== "undefined" && window.innerWidth < 768,
	);
	const [reducedMotion, setReducedMotion] = useState(
		() =>
			typeof window !== "undefined" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches,
	);

	const today = todayStr();

	useEffect(() => {
		async function load() {
			try {
				const [sRes, stRes, pRes] = await Promise.all([
					fetch("/api/siswa"),
					fetch("/api/setoran"),
					fetch(`/api/presensi?tanggal=${today}`),
				]);
				if (sRes.ok) setSiswaList(await sRes.json());
				if (stRes.ok) setSetoranList(await stRes.json());
				if (pRes.ok) setPresensiList(await pRes.json());
			} catch {}
			setLoading(false);
		}
		load();
	}, [today]);

	useEffect(() => {
		function onResize() {
			setIsMobile(window.innerWidth < 768);
		}
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	useEffect(() => {
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		const update = () => setReducedMotion(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	const todayPresensiMap = new Map(presensiList.map((p) => [p.siswaId, p]));

	const hadirCount = presensiList.filter((p) => p.status === "Hadir").length;
	const todaySubmissionStudentIds = new Set(
		setoranList.filter((r) => r.tanggal === today).map((r) => r.siswaId),
	);
	const sudahSetor = todaySubmissionStudentIds.size;
	const belumSetor = siswaList.length - sudahSetor;

	const hasStudents = siswaList.length > 0;
	const showGettingStarted = !hasStudents || setoranList.length === 0;

	// Who still needs to recite today: present/unmarked students first, absent ones last.
	const lastSetoranBySiswa = new Map<string, Setoran>();
	for (const r of setoranList) {
		const prev = lastSetoranBySiswa.get(r.siswaId);
		if (!prev || r.tanggal > prev.tanggal) lastSetoranBySiswa.set(r.siswaId, r);
	}
	const setorQueue = siswaList
		.filter((s) => !todaySubmissionStudentIds.has(s.id))
		.map((s) => {
			const status = todayPresensiMap.get(s.id)?.status;
			return {
				siswa: s,
				last: lastSetoranBySiswa.get(s.id),
				absence: status && status !== "Hadir" ? status : null,
			};
		})
		.sort((a, b) => Number(Boolean(a.absence)) - Number(Boolean(b.absence)));

	const weeklyData = getWeeklyData(setoranList);
	const monthlyData = getMonthlyData(setoranList);
	const chartData = chartRange === "week" ? weeklyData : monthlyData;

	const recentSetoran = [...setoranList]
		.sort(
			(a, b) => b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id),
		)
		.slice(0, 8);

	const attentionNeeded = siswaList.filter((s) => {
		const recent = setoranList
			.filter((r) => r.siswaId === s.id)
			.sort((a, b) => b.tanggal.localeCompare(a.tanggal))
			.slice(0, 3);
		return recent.some((r) => r.status === "Tidak Lancar");
	});

	const handlePresensiChange = useCallback(
		async (siswaId: string, status: PresensiStatus) => {
			const existing = todayPresensiMap.get(siswaId);
			const nama = siswaList.find((s) => s.id === siswaId)?.nama;

			if (existing && existing.status === status) {
				await fetch(`/api/presensi?id=${existing.id}`, { method: "DELETE" });
				setPresensiList((prev) => prev.filter((p) => p.siswaId !== siswaId));
				setAnnounce(`Presensi ${nama} dihapus`);
				return;
			}

			if (existing) {
				const res = await fetch("/api/presensi", {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ id: existing.id, status }),
				});
				if (res.ok) {
					setPresensiList((prev) =>
						prev.map((p) => (p.siswaId === siswaId ? { ...p, status } : p)),
					);
					setAnnounce(`${nama}: ${status}`);
				}
			} else {
				const res = await fetch("/api/presensi", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ siswaId, tanggal: today, status }),
				});
				if (res.ok) {
					const row = await res.json();
					setPresensiList((prev) => [...prev, row]);
					setAnnounce(`${nama}: ${status}`);
				}
			}
		},
		[today, todayPresensiMap, siswaList],
	);

	const markAllPresent = useCallback(async () => {
		const promises = siswaList
			.filter(
				(s) =>
					!todayPresensiMap.has(s.id) ||
					todayPresensiMap.get(s.id)?.status !== "Hadir",
			)
			.map(async (s) => {
				const existing = todayPresensiMap.get(s.id);
				if (existing) {
					return fetch("/api/presensi", {
						method: "PUT",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ id: existing.id, status: "Hadir" }),
					});
				}
				return fetch("/api/presensi", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						siswaId: s.id,
						tanggal: today,
						status: "Hadir",
					}),
				});
			});
		await Promise.all(promises);
		const pRes = await fetch(`/api/presensi?tanggal=${today}`);
		if (pRes.ok) setPresensiList(await pRes.json());
	}, [siswaList, todayPresensiMap, today]);

	const resetPresensi = useCallback(async () => {
		const promises = presensiList.map((p) =>
			fetch(`/api/presensi?id=${p.id}`, { method: "DELETE" }),
		);
		await Promise.all(promises);
		setPresensiList([]);
	}, [presensiList]);

	if (loading) {
		return (
			<div className="flex items-center justify-center py-20">
				<div className="text-sm text-muted-foreground">Memuat data...</div>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-6xl space-y-5 pb-20 md:pb-6">
			<PageHeader
				title="Beranda"
				subtitle={new Date(`${today}T00:00:00`).toLocaleDateString("id-ID", {
					weekday: "long",
					day: "numeric",
					month: "long",
					year: "numeric",
				})}
				actions={
					<Button
						variant="outline"
						size="sm"
						onClick={() => setMushafOpen(!mushafOpen)}
					>
						<HugeiconsIcon icon={BookOpen01Icon} className="mr-1.5 size-4" />
						{mushafOpen ? "Tutup Mushaf" : "Buka Mushaf"}
					</Button>
				}
			/>

			{/* Mushaf Panel (read-only) */}
			<MushafPanel
				open={mushafOpen}
				onClose={() => setMushafOpen(false)}
				mode="read"
				onSelect={() => {}}
			/>

			{showGettingStarted && (
				<GettingStarted
					hasStudents={hasStudents}
					hasAttendanceToday={presensiList.length > 0}
					hasSetoran={setoranList.length > 0}
				/>
			)}

			{hasStudents && (
				<div className="grid grid-cols-3 gap-2 sm:gap-3">
					<StatCard
						icon={CalendarCheck}
						label="Hadir hari ini"
						value={`${hadirCount}/${siswaList.length}`}
						color="text-system-green"
						sub={`${Math.round((hadirCount / siswaList.length) * 100)}% kehadiran`}
						action="presensi"
					/>
					<StatCard
						icon={BookOpen}
						label="Sudah setor"
						value={sudahSetor}
						color="text-primary"
						sub="hari ini"
						action="sudah-setor"
					/>
					<StatCard
						icon={Clock}
						label="Belum setor"
						value={belumSetor}
						color="text-system-orange"
						sub="hari ini"
						action="belum-setor"
					/>
				</div>
			)}

			{view === "sudah-setor" && (
				<section className="rounded-2xl bg-card p-4 shadow-[var(--shadow-surface)]" aria-live="polite">
					<div className="mb-3 flex items-center justify-between gap-3">
						<h2 className="text-base font-semibold">Setoran Hari Ini</h2>
						<Link
							to="/dashboard"
							search={{}}
							className="rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
						>
							Tutup
						</Link>
					</div>
					{sudahSetor === 0 ? (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Belum ada setoran hari ini.
						</p>
					) : (
						<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
							{setoranList
									.filter((record) => record.tanggal === today)
									.map((record) => (
										<div key={record.id} className="rounded-xl bg-muted/50 px-3 py-2.5">
											<p className="truncate text-sm font-semibold">
												{siswaList.find((student) => student.id === record.siswaId)?.nama ?? "—"}
											</p>
											<p className="text-xs text-muted-foreground">
												{record.type} · {getSurahName(record.surah)} · Ayat {record.ayatAwal}–{record.ayatAkhir}
											</p>
										</div>
									))}
						</div>
					)}
				</section>
			)}

			{hasStudents && (
				<>
			{/* Presensi */}
			<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
				<div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<h2 className="text-base font-semibold">Presensi Hari Ini</h2>
					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							className="flex-1 sm:flex-none"
							onClick={markAllPresent}
						>
							Semua Hadir
						</Button>
						<Button
							variant="outline"
							size="sm"
							className="flex-1 sm:flex-none"
							onClick={() => setResetOpen(true)}
						>
							Atur Ulang
						</Button>
					</div>
				</div>
				<div role="status" aria-live="polite" className="sr-only">
					{announce}
				</div>
				{/* Summary bar */}
				<div className="mb-3 flex items-center gap-4 rounded-xl bg-muted/50 px-4 py-2.5">
					<div className="flex-1">
						<div className="h-2 overflow-hidden rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-system-green transition-[width]"
								style={{
									width: `${siswaList.length > 0 ? Math.round((hadirCount / siswaList.length) * 100) : 0}%`,
								}}
							/>
						</div>
					</div>
					<span className="shrink-0 text-xs font-semibold text-muted-foreground">
						{hadirCount}/{siswaList.length} Hadir
					</span>
				</div>
				<div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
					<span className="inline-flex items-center gap-1">
						<span className="inline-block size-2 rounded-sm bg-system-green" />H
						= Hadir
					</span>
					<span className="inline-flex items-center gap-1">
						<span className="inline-block size-2 rounded-sm bg-system-blue" />I =
						Izin
					</span>
					<span className="inline-flex items-center gap-1">
						<span className="inline-block size-2 rounded-sm bg-system-orange" />S =
						Sakit
					</span>
					<span className="inline-flex items-center gap-1">
						<span className="inline-block size-2 rounded-sm bg-system-red" />A =
						Alpha
					</span>
				</div>
				{siswaList.length > 0 ? (
					<>
						<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
							{siswaList.slice(0, 8).map((s) => {
								const current = todayPresensiMap.get(s.id)?.status;
								return (
									<div
										key={s.id}
										className="flex flex-col gap-2 rounded-xl bg-muted/50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:py-2"
									>
										<span className="truncate text-[0.9375rem] font-medium sm:text-sm">
											{s.nama}
										</span>
										<div className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-1">
											{PRESENSI_STATUSES.map((st) => (
												<button
													type="button"
													key={st}
													onClick={() => handlePresensiChange(s.id, st)}
													aria-label={`Tandai ${s.nama}: ${st}`}
													aria-pressed={current === st}
													className={`min-h-[44px] rounded-md px-2 py-1.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[44px] ${
														current === st ? CHIP_ACTIVE[st] : CHIP_COLORS[st]
													}`}
												>
													{st[0]}
												</button>
											))}
										</div>
									</div>
								);
							})}
						</div>
						{siswaList.length > 8 && (
							<Link
								to="/presensi"
								className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-muted/50 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
							>
								Lihat Semua Presensi ({siswaList.length} siswa)
							</Link>
						)}
					</>
				) : (
					<p className="py-8 text-center text-sm text-muted-foreground">
						Belum ada siswa.{" "}
						<Link
							to="/manajemen-data"
							hash="kelola-siswa"
							className="font-medium text-primary hover:underline"
						>
							Tambah siswa
						</Link>
					</p>
				)}
			</div>

			<section
				id="belum-setor"
				aria-labelledby="belum-setor-heading"
				className="scroll-mt-20 rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]"
			>
				<div className="mb-2 flex items-baseline justify-between gap-3">
					<h2 id="belum-setor-heading" className="text-base font-semibold">
						Belum setor hari ini
					</h2>
					<span className="text-xs tabular-nums text-muted-foreground">
						{belumSetor} dari {siswaList.length} siswa
					</span>
				</div>
				{setorQueue.length === 0 ? (
					<p className="py-6 text-center text-sm text-muted-foreground">
						Semua siswa sudah setor hari ini.
					</p>
				) : (
					<>
						<ul className="divide-y divide-border">
							{(showAllQueue ? setorQueue : setorQueue.slice(0, QUEUE_LIMIT)).map(
								({ siswa, last, absence }) => (
									<li
										key={siswa.id}
										className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5"
									>
										<div className="min-w-0 flex-1">
											<p className="truncate text-[0.9375rem] font-medium">
												{siswa.nama}
												{absence && (
													<span className="ml-2 rounded-md bg-muted px-1.5 py-0.5 text-[0.6875rem] font-semibold text-muted-foreground">
														{absence}
													</span>
												)}
											</p>
											<p className="truncate text-xs text-muted-foreground">
												{last
													? `Terakhir: ${getSurahName(last.lintas && last.surahAkhir ? last.surahAkhir : last.surah)} ayat ${last.ayatAkhir} · ${fmtDate(last.tanggal)}`
													: "Belum pernah setor"}
											</p>
										</div>
										<div className="flex w-full gap-2 sm:w-auto">
											<Link
												to="/ziyadah"
												search={{ siswa: siswa.id }}
												className={cn(buttonVariants({ size: "sm" }), "flex-1 sm:flex-none")}
											>
												Ziyadah
											</Link>
											<Link
												to="/murajaah"
												search={{ siswa: siswa.id }}
												className={cn(
													buttonVariants({ size: "sm", variant: "outline" }),
													"flex-1 sm:flex-none",
												)}
											>
												Murajaah
											</Link>
										</div>
									</li>
								),
							)}
						</ul>
						{setorQueue.length > QUEUE_LIMIT && (
							<button
								type="button"
								onClick={() => setShowAllQueue((v) => !v)}
								className="mt-2 w-full rounded-xl py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
							>
								{showAllQueue
									? "Tampilkan lebih sedikit"
									: `Tampilkan semua (${setorQueue.length})`}
							</button>
						)}
					</>
				)}
			</section>

				</>
			)}

			{setoranList.length > 0 && (
				<>
			{/* Weekly/Monthly: Bar / Line */}
			<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
				{isMobile ? (
					/* Mobile: vertical stack */
					<div className="space-y-3">
						<div>
							<h2 className="text-base font-semibold">
								Setoran {chartRange === "week" ? "Minggu" : "Bulan"} Ini
							</h2>
							<p className="mt-0.5 text-xs text-muted-foreground">
								Statistik setoran{" "}
								{chartRange === "week" ? "7 hari terakhir" : "bulan ini"}
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-2">
							<div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
								{(
									[
										["week", "Minggu"],
										["month", "Bulan"],
									] as const
								).map(([key, label]) => (
									<button
										key={key}
										type="button"
										onClick={() => setChartRange(key)}
										aria-pressed={chartRange === key}
										className={`min-h-11 rounded-md px-4 text-[0.8125rem] font-medium transition-colors sm:min-h-0 sm:px-3 sm:py-1 sm:text-xs ${
											chartRange === key
												? "bg-background text-foreground shadow-sm"
												: "text-muted-foreground hover:text-foreground"
										}`}
									>
										{label}
									</button>
								))}
							</div>
							<div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
								{(
									[
										["bar", "Batang"],
										["line", "Garis"],
									] as const
								).map(([key, label]) => (
									<button
										key={key}
										type="button"
										onClick={() => setChartType(key)}
										aria-pressed={chartType === key}
										className={`min-h-11 rounded-md px-4 text-[0.8125rem] font-medium transition-colors sm:min-h-0 sm:px-3 sm:py-1 sm:text-xs ${
											chartType === key
												? "bg-background text-foreground shadow-sm"
												: "text-muted-foreground hover:text-foreground"
										}`}
									>
										{label}
									</button>
								))}
							</div>
						</div>
						{/* Legend — compact pills */}
						<div className="flex items-center justify-center gap-4 text-xs font-medium">
							<span className="inline-flex items-center gap-1.5">
								<span className="size-2 rounded-full bg-[var(--chart-1)]" />
								Ziyadah
							</span>
							<span className="inline-flex items-center gap-1.5">
								<span className="size-2 rounded-full bg-[var(--chart-2)]" />
								Murajaah
							</span>
						</div>
						{chartData.length > 0 ? (
							<ChartBlock
								chartType={chartType}
								chartData={chartData}
								height={220}
								reducedMotion={reducedMotion}
							/>
						) : (
							<div className="flex flex-col items-center gap-2 py-10">
								<HugeiconsIcon
									icon={BookOpen}
									className="size-8 text-muted-foreground/30"
									strokeWidth={1.5}
								/>
								<p className="text-sm text-muted-foreground">
									Belum ada setoran {chartRange === "week" ? "minggu" : "bulan"}{" "}
									ini
								</p>
								<p className="text-xs text-muted-foreground/60">
									Mulai input Ziyadah atau Murajaah agar statistik dapat
									ditampilkan
								</p>
							</div>
						)}
					</div>
				) : (
					/* Desktop: unchanged layout */
					<>
						<div className="mb-4 flex items-center justify-between">
							<h2 className="text-base font-semibold">
								Setoran {chartRange === "week" ? "Minggu" : "Bulan"} Ini
							</h2>
							<div className="flex items-center gap-2">
								<div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
									{(
										[
											["week", "Minggu"],
											["month", "Bulan"],
										] as const
									).map(([key, label]) => (
										<button
											key={key}
											type="button"
											onClick={() => setChartRange(key)}
											aria-pressed={chartRange === key}
											className={`min-h-11 rounded-md px-4 text-[0.8125rem] font-medium transition-colors sm:min-h-0 sm:px-3 sm:py-1 sm:text-xs ${
												chartRange === key
													? "bg-background text-foreground shadow-sm"
													: "text-muted-foreground hover:text-foreground"
											}`}
										>
											{label}
										</button>
									))}
								</div>
								<div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
									{(
										[
											["bar", "Batang"],
											["line", "Garis"],
										] as const
									).map(([key, label]) => (
										<button
											key={key}
											type="button"
											onClick={() => setChartType(key)}
											aria-pressed={chartType === key}
											className={`min-h-11 rounded-md px-4 text-[0.8125rem] font-medium transition-colors sm:min-h-0 sm:px-3 sm:py-1 sm:text-xs ${
												chartType === key
													? "bg-background text-foreground shadow-sm"
													: "text-muted-foreground hover:text-foreground"
											}`}
										>
											{label}
										</button>
									))}
								</div>
							</div>
						</div>
						{chartData.length > 0 ? (
							<ChartBlock
								chartType={chartType}
								chartData={chartData}
								height={200}
								reducedMotion={reducedMotion}
							/>
						) : (
							<p className="py-8 text-center text-sm text-muted-foreground">
								Belum ada setoran {chartRange === "week" ? "minggu" : "bulan"}{" "}
								ini
							</p>
						)}
					</>
				)}
			</div>
				</>
			)}

			{/* Recent Activity */}
			{recentSetoran.length > 0 && (
				<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
					<h2 className="mb-4 text-base font-semibold">Aktivitas Terakhir</h2>
					<div className="space-y-2">
						{recentSetoran.map((r) => {
							const siswa = siswaList.find((s) => s.id === r.siswaId);
							return (
								<div
									key={r.id}
								className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2 transition-colors duration-150 hover:bg-muted"
								>
									<div className="min-w-0">
										<p className="text-sm font-medium truncate">
											{siswa?.nama ?? "—"}
										</p>
									<p className="text-xs font-medium text-primary">{r.type}</p>
									<p className="text-xs text-muted-foreground">
											{r.lintas && r.surahAkhir
												? `${getSurahName(r.surah)} → ${getSurahName(r.surahAkhir)} (${r.ayatAwal}–${r.ayatAkhir})`
												: `${getSurahName(r.surah)} ${r.ayatAwal}–${r.ayatAkhir}`}
										</p>
									</div>
									<div className="flex items-center gap-2 shrink-0">
										<span
											className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
												STATUS_COLORS[r.status] ?? ""
											}`}
										>
											{r.status}
										</span>
										<span className="text-xs text-muted-foreground">
											{fmtDate(r.tanggal)}
										</span>
									</div>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Attention Needed */}
			{attentionNeeded.length > 0 && (
				<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
					<h2 className="mb-4 text-base font-semibold">Perlu Perhatian</h2>
					<div className="space-y-3">
						{attentionNeeded.map((s) => {
							const recent = setoranList
								.filter((r) => r.siswaId === s.id)
								.sort((a, b) => b.tanggal.localeCompare(a.tanggal))
								.slice(0, 1);
							const last = recent[0];
							const prog = calcProgress(
								s,
								setoranList.filter((r) => r.siswaId === s.id),
							);
							return (
								<div
									key={s.id}
									className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 transition-colors duration-200 hover:bg-muted"
								>
									<div>
										<p className="text-sm font-semibold">{s.nama}</p>
										<p className="text-xs text-muted-foreground">
											{last?.status} — {fmtDate(last?.tanggal)}
											{!prog.noTarget && ` • ${prog.pct}%`}
										</p>
									</div>
									<span
										className={`rounded-full px-3 py-1 text-xs font-semibold ${
											STATUS_COLORS[last?.status ?? ""] ?? ""
										}`}
									>
										{last?.status}
									</span>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{hasStudents && (
				<>
			{/* Siswa Progress */}
			<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
				<h2 className="mb-4 text-base font-semibold">Progres Siswa</h2>
				{siswaList.length > 0 ? (
					<>
						<div className="space-y-3">
							{siswaList
								.map((s) => {
									const prog = calcProgress(
										s,
										setoranList.filter((r) => r.siswaId === s.id),
									);
									return { siswa: s, ...prog };
								})
								.sort((a, b) => b.pct - a.pct)
								.slice(0, 5)
								.map((item, i) => (
									<div key={item.siswa.id} className="space-y-1.5">
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-2">
												<span className="flex size-5 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
													{i + 1}
												</span>
												<span className="text-sm font-semibold">
													{item.siswa.nama}
												</span>
											</div>
											<span className="text-xs text-muted-foreground">
												{item.noTarget
													? "Belum ada target"
													: `${item.current}/${item.target} ${item.unit.toLowerCase()} (${item.pct}%)`}
											</span>
										</div>
										{!item.noTarget && (
											<div className="h-2 overflow-hidden rounded-full bg-muted">
												<div
													className="h-full rounded-full bg-primary transition-[width]"
													style={{ width: `${item.pct}%` }}
												/>
											</div>
										)}
									</div>
								))}
						</div>
						{siswaList.length > 5 && (
							<Link
								to="/laporan"
								className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-muted/50 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
							>
								Lihat Semua Siswa ({siswaList.length})
							</Link>
						)}
					</>
				) : (
					<p className="py-8 text-center text-sm text-muted-foreground">
						Belum ada siswa.{" "}
						<Link
							to="/manajemen-data"
							hash="kelola-siswa"
							className="font-medium text-primary hover:underline"
						>
							Tambah siswa
						</Link>
					</p>
				)}
			</div>
				</>
			)}

			{/* Reset confirmation */}
			<AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
				<AlertDialogContent size="sm">
					<AlertDialogHeader>
						<AlertDialogTitle>Hapus semua presensi hari ini?</AlertDialogTitle>
						<AlertDialogDescription>
							Status kehadiran {fmtDate(today)} untuk semua siswa akan dihapus
							dan tidak dapat dipulihkan.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel onClick={() => setResetOpen(false)}>
							Batal
						</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							onClick={() => {
								setResetOpen(false);
								resetPresensi();
							}}
						>
							Hapus presensi
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

function ChartBlock({
	chartType,
	chartData,
	height,
	reducedMotion,
}: {
	chartType: "bar" | "line";
	chartData: { day: string; ziyadah: number; murajaah: number }[];
	height: number;
	reducedMotion: boolean;
}) {
	if (chartType === "bar") {
		return (
			<ResponsiveContainer width="100%" height={height}>
				<BarChart data={chartData}>
					<CartesianGrid
						strokeDasharray="3 3"
						className="[stroke:var(--border)]"
						strokeOpacity={0.15}
					/>
					<XAxis dataKey="day" className="text-xs" />
					<YAxis className="text-xs" />
					<Tooltip
						contentStyle={{
							borderRadius: "0.75rem",
							border: "1px solid var(--border)",
							background: "var(--card)",
							fontSize: "0.875rem",
						}}
					/>
					<Bar
						dataKey="ziyadah"
						name="Ziyadah"
						fill="var(--chart-1)"
						radius={[4, 4, 0, 0]}
						isAnimationActive={!reducedMotion}
						animationDuration={200}
						animationEasing="cubic-bezier(0.23,1,0.32,1)"
					/>
					<Bar
						dataKey="murajaah"
						name="Murajaah"
						fill="var(--chart-2)"
						radius={[4, 4, 0, 0]}
						isAnimationActive={!reducedMotion}
						animationDuration={200}
						animationEasing="cubic-bezier(0.23,1,0.32,1)"
					/>
				</BarChart>
			</ResponsiveContainer>
		);
	}
	return (
		<ResponsiveContainer width="100%" height={height}>
			<LineChart data={chartData}>
				<CartesianGrid
					strokeDasharray="3 3"
					className="[stroke:var(--border)]"
					strokeOpacity={0.15}
				/>
				<XAxis dataKey="day" className="text-xs" />
				<YAxis className="text-xs" />
				<Tooltip
					contentStyle={{
						borderRadius: "0.75rem",
						border: "1px solid var(--border)",
						background: "var(--card)",
						fontSize: "0.875rem",
					}}
				/>
				<Line
					type="monotone"
					dataKey="ziyadah"
					name="Ziyadah"
					stroke="var(--chart-1)"
					strokeWidth={2}
					dot={{ fill: "var(--chart-1)", r: 4 }}
					isAnimationActive={!reducedMotion}
					animationDuration={200}
					animationEasing="cubic-bezier(0.23,1,0.32,1)"
				/>
				<Line
					type="monotone"
					dataKey="murajaah"
					name="Murajaah"
					stroke="var(--chart-2)"
					strokeWidth={2}
					dot={{ fill: "var(--chart-2)", r: 4 }}
					isAnimationActive={!reducedMotion}
					animationDuration={200}
					animationEasing="cubic-bezier(0.23,1,0.32,1)"
				/>
			</LineChart>
		</ResponsiveContainer>
	);
}

function StatCard({
	icon,
	label,
	value,
	color,
	sub,
	action,
}: {
	icon: IconSvgObject;
	label: string;
	value: number | string;
	color: string;
	sub?: string;
	action?: "presensi" | "sudah-setor" | "belum-setor";
}) {
	const content = (
		<>
			<div
				className={`hidden size-10 shrink-0 items-center justify-center rounded-[0.75rem] bg-muted sm:flex ${color}`}
			>
				<HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-5" />
			</div>
			<div className="min-w-0">
				<p className="text-[0.8125rem] text-muted-foreground">{label}</p>
				<p className="text-[1.25rem] font-bold leading-tight tracking-[-0.02em] tabular-nums sm:text-[1.5rem]">
					{value}
				</p>
				{sub && (
					<p className="mt-0.5 text-[0.75rem] leading-snug text-muted-foreground">
						{sub}
					</p>
				)}
			</div>
		</>
	);
	const className = `flex min-h-20 items-center gap-3 rounded-2xl border bg-card p-3 text-left sm:min-h-24 sm:p-4 shadow-xs transition-[border-color,background-color,box-shadow] ${
		action
			? "hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
			: ""
	}`;

	if (action === "presensi") {
		return (
			<Link to="/presensi" className={className} aria-label="Buka presensi hari ini">
				{content}
			</Link>
		);
	}
	if (action === "belum-setor") {
		return (
			<Link to="/dashboard" hash="belum-setor" className={className}>
				{content}
			</Link>
		);
	}
	if (action) {
		return (
			<Link to="/dashboard" search={{ view: action }} className={className}>
				{content}
			</Link>
		);
	}
	return <div className={className}>{content}</div>;
}

function getWeeklyData(setoran: Setoran[]) {
	const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
	const now = new Date();
	const weekAgo = new Date(now);
	weekAgo.setDate(weekAgo.getDate() - 6);

	const data: Record<string, { ziyadah: number; murajaah: number }> = {};
	for (let i = 0; i < 7; i++) {
		const d = new Date(weekAgo);
		d.setDate(d.getDate() + i);
		const key = localDateString(d);
		data[key] = { ziyadah: 0, murajaah: 0 };
	}

	setoran.forEach((r) => {
		if (r.tanggal in data) {
			if (r.type === "Ziyadah") {
				data[r.tanggal].ziyadah++;
			} else {
				data[r.tanggal].murajaah++;
			}
		}
	});

	return Object.entries(data).map(([date, counts]) => {
		const d = new Date(`${date}T00:00:00`);
		return {
			day: days[d.getDay()],
			tanggal: d.toLocaleDateString("id-ID", {
				day: "numeric",
				month: "short",
			}),
			...counts,
		};
	});
}

function getMonthlyData(setoran: Setoran[]) {
	const now = new Date();
	const year = now.getFullYear();
	const month = now.getMonth();
	const daysInMonth = new Date(year, month + 1, 0).getDate();

	const data: Record<string, { ziyadah: number; murajaah: number }> = {};
	for (let i = 1; i <= daysInMonth; i++) {
		const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
		data[key] = { ziyadah: 0, murajaah: 0 };
	}

	setoran.forEach((r) => {
		if (r.tanggal in data) {
			if (r.type === "Ziyadah") data[r.tanggal].ziyadah++;
			else data[r.tanggal].murajaah++;
		}
	});

	return Object.entries(data).map(([date, counts]) => {
		const dayNum = Number.parseInt(date.split("-")[2] ?? "1", 10);
		return {
			day: String(dayNum),
			tanggal: new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
				day: "numeric",
				month: "short",
			}),
			...counts,
		};
	});
}

function fmtDate(date?: string) {
	if (!date) return "";
	return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

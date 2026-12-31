import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip as ChartTooltip,
	XAxis,
	YAxis,
} from "recharts";
import { toast } from "sonner";
import { PdfPreviewDialog } from "@/components/pdf-preview-dialog";
import { PresensiExportDialog } from "@/components/presensi-export-dialog";
import { StudentModal } from "@/components/student-modal";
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
import { LoadError } from "@/components/load-error";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { fetchJson } from "@/lib/fetch-json";
import { GRADE_COLORS } from "@/lib/grades";
import { calcProgress } from "@/lib/progress";
import { SURAH_DATA } from "@/lib/surah-data";
import { localDateString, localMonthString } from "@/lib/utils";

interface Siswa {
	id: string;
	nama: string;
	hafalan: number;
	target: number;
	mulaiHafalan?: string | null;
	juzAwal?: number[];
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
	juz?: string | null;
	catatan?: string;
	isMutqin?: boolean;
}

const PIE_COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--destructive)"];

const AVATAR_COLORS: Record<string, string[]> = {
	a: ["#f0fdf4", "#166534"],
	b: ["#eff6ff", "#1e40af"],
	c: ["#fefce8", "#854d0e"],
};

function getAvatarColors(n: string): [string, string] {
	return (
		(AVATAR_COLORS[(n[0] || "a").toLowerCase()] as [string, string]) || [
			"#f0fdf4",
			"#1a5c5c",
		]
	);
}

function surahDisplay(r: Setoran): string {
	const startName =
		SURAH_DATA.find((s) => s.number === r.surah)?.name ?? `#${r.surah}`;
	if (!r.lintas || !r.surahAkhir) return startName;
	const endName =
		SURAH_DATA.find((s) => s.number === r.surahAkhir)?.name ??
		`#${r.surahAkhir}`;
	return `${startName} → ${endName}`;
}

function surahAyatDisplay(r: Setoran): string {
	if (r.lintas && r.surahAkhir) {
		return `${surahDisplay(r)} (${r.ayatAwal}–${r.ayatAkhir})`;
	}
	return `${surahDisplay(r)} (${r.ayatAwal}–${r.ayatAkhir})`;
}

export const Route = createFileRoute("/_authed/laporan")({
	validateSearch: (search: Record<string, unknown>): { siswa?: string } =>
		typeof search.siswa === "string" ? { siswa: search.siswa } : {},
	component: LaporanPage,
});

function LaporanPage() {
	const { siswa: siswaFromSearch } = Route.useSearch();
	const [siswaList, setSiswaList] = useState<Siswa[]>([]);
	const [setoranList, setSetoranList] = useState<Setoran[]>([]);
	const [view, setView] = useState<"grid" | "list">("grid");
	const [selectedSiswa, setSelectedSiswa] = useState<string | null>(
		siswaFromSearch ?? null,
	);
	const [modalSiswa, setModalSiswa] = useState<Siswa | null>(null);
	const [halaqahName, setHalaqahName] = useState<string>("");
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState(false);
	const [previewOpen, setPreviewOpen] = useState(false);
	const [presensiExportOpen, setPresensiExportOpen] = useState(false);
	const [studentSearch, setStudentSearch] = useState("");
	const [studentSort, setStudentSort] = useState<
		"progres" | "nama" | "setoran"
	>("progres");
	const [showAllStudents, setShowAllStudents] = useState(false);
	const [riwayatPage, setRiwayatPage] = useState(1);
	const RIWAYAT_PER_PAGE = 30;
	const defaultMonth = localMonthString();
	const [exportPeriode, setExportPeriode] = useState(defaultMonth);
	const [setoranToDelete, setSetoranToDelete] = useState<string | null>(null);

	async function deleteSetoran(id: string) {
		const res = await fetch(`/api/setoran?id=${id}`, { method: "DELETE" });
		if (res.ok) {
			toast.success("Setoran dihapus");
			setSetoranList((prev) => prev.filter((s) => s.id !== id));
		} else {
			toast.error("Setoran gagal dihapus. Coba lagi.");
		}
	}

	useEffect(() => {
		async function load() {
			try {
				const [students, records, profile] = await Promise.all([
					fetchJson<Siswa[]>("/api/siswa"),
					fetchJson<Setoran[]>("/api/setoran"),
					fetchJson<{ halaqah?: string } | null>("/api/user-profile"),
				]);
				setSiswaList(students);
				setSetoranList(records);
				if (profile?.halaqah) setHalaqahName(profile.halaqah);
			} catch {
				setLoadError(true);
			}
			setLoading(false);
		}
		load();
	}, []);

	const filteredSetoran = selectedSiswa
		? setoranList.filter((r) => r.siswaId === selectedSiswa)
		: setoranList;

	const now = new Date();
	const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
	const monthEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-31`;
	const monthlySetoran = filteredSetoran.filter(
		(r) => r.tanggal >= monthStart && r.tanggal <= monthEnd,
	);

	const statusCounts = monthlySetoran.reduce(
		(acc, r) => {
			acc[r.status] = (acc[r.status] || 0) + 1;
			return acc;
		},
		{} as Record<string, number>,
	);
	const pieData = Object.entries(statusCounts).map(([name, value]) => ({
		name,
		value,
	}));

	const weeklyTrend = getWeeklyTrend(filteredSetoran);

	// Monthly insight computations
	const uniqueJuzSet = new Set<number>();
	monthlySetoran.forEach((r) => {
		if (r.lintas && r.juz) {
			const pts = String(r.juz)
				.split("-")
				.map(Number)
				.filter((n) => !Number.isNaN(n));
			for (let j = pts[0]; j <= (pts[1] ?? pts[0]); j++) uniqueJuzSet.add(j);
		} else {
			const surah = SURAH_DATA.find((s) => s.number === r.surah);
			if (surah) {
				for (let j = surah.juzStart; j <= surah.juzEnd; j++)
					uniqueJuzSet.add(j);
			}
		}
	});
	const juzCompleted = uniqueJuzSet.size;

	const topGrade =
		monthlySetoran.find((r) => r.status === "Lancar")?.status ||
		monthlySetoran.find((r) => r.status === "Mulai Lancar")?.status ||
		monthlySetoran[0]?.status ||
		"—";

	const avgProgress =
		siswaList.length > 0
			? Math.round(
					siswaList.reduce((sum, s) => {
						const recs = setoranList.filter((r) => r.siswaId === s.id);
						return sum + calcProgress(s, recs).pct;
					}, 0) / siswaList.length,
				)
			: 0;
	const ATTENTION_DAYS = 7;
	const gradeRank: Record<string, number> = {
		"Tidak Lancar": 1,
		Jayyid: 1,
		"Mulai Lancar": 2,
		"Jayyid Jiddan": 2,
		Lancar: 3,
		Mumtaz: 3,
		Mutqin: 4,
	};
	const studentsBelowTarget = siswaList.filter((student) => {
		const progress = calcProgress(
			student,
			setoranList.filter((record) => record.siswaId === student.id),
		);
		return !progress.noTarget && progress.pct < 100;
	});
	const studentsWithoutRecentSubmission = siswaList.filter((student) => {
		const latest = setoranList
			.filter((record) => record.siswaId === student.id)
			.sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0];
		if (!latest) return true;
		const latestDate = new Date(`${latest.tanggal}T00:00:00`);
		const ageInDays = Math.floor(
			(now.getTime() - latestDate.getTime()) / (24 * 60 * 60 * 1000),
		);
		return ageInDays >= ATTENTION_DAYS;
	});
	const studentsWithDecliningGrade = siswaList.filter((student) => {
		const recent = setoranList
			.filter((record) => record.siswaId === student.id)
			.sort(
				(a, b) =>
					b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id),
			)
			.slice(0, 2);
		if (recent.length < 2) return false;
		return (gradeRank[recent[0]?.status ?? ""] ?? 0) <
			(gradeRank[recent[1]?.status ?? ""] ?? 0);
	});
	const attentionReasons = [
		studentsBelowTarget.length > 0
			? `${studentsBelowTarget.length} siswa masih di bawah target`
			: null,
		studentsWithoutRecentSubmission.length > 0
			? `${studentsWithoutRecentSubmission.length} siswa tidak memiliki setoran dalam ${ATTENTION_DAYS} hari terakhir`
			: null,
		studentsWithDecliningGrade.length > 0
			? `Penilaian terbaru menurun pada ${studentsWithDecliningGrade.length} siswa`
			: null,
	].filter((reason): reason is string => Boolean(reason));

	// No students means nothing to evaluate — don't claim "Dalam Jalur" on zero data.
	const hasData = siswaList.length > 0;
	const statusLabel = !hasData
		? "Belum ada data"
		: attentionReasons.length > 0
			? "Perlu Perhatian"
			: avgProgress >= 80
			? "Target Terlampaui"
			: "Dalam Jalur";

	const statusColor = !hasData
		? "border-border bg-muted text-muted-foreground"
		: attentionReasons.length > 0
			? "border-system-orange/30 bg-system-orange/10 text-system-orange"
			: "border-system-green/30 bg-system-green/10 text-system-green";

	function exportCSV() {
		if (filteredSetoran.length === 0) {
			toast.error("Tidak ada data untuk diekspor");
			return;
		}

		const siswaMap = Object.fromEntries(siswaList.map((s) => [s.id, s.nama]));
		let csv = "Tanggal,Nama,Jenis,Surah,Ayat,Status,Catatan\n";
		filteredSetoran.forEach((r) => {
			const setoranText = surahAyatDisplay(r);
			const cat = (r.catatan || "").replace(/"/g, '""');
			csv += `${r.tanggal},"${siswaMap[r.siswaId] ?? "?"}",${r.type},"${setoranText}",${r.status},"${cat}"\n`;
		});

		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `Laporan_${localDateString(now)}.csv`;
		a.click();
		URL.revokeObjectURL(url);
		toast.success("CSV diekspor!");
	}

	async function exportPDF() {
		setPreviewOpen(true);
	}

	if (loading) {
		return (
			<div className="flex items-center justify-center py-20">
				<div className="text-sm text-muted-foreground">Memuat data...</div>
			</div>
		);
	}

	if (loadError) return <LoadError />;

	return (
		<div className="mx-auto max-w-6xl space-y-6 pb-20 md:pb-6 print:space-y-4 print:pb-0">
			<div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
				<div>
					<h1 className="text-large-title">
						Laporan
					</h1>
					<p className="mt-0.5 text-[0.9375rem] leading-snug text-muted-foreground">
						{monthlySetoran.length} setoran bulan ini
					</p>
				</div>
				<div className="ml-auto flex items-center gap-2">
					<div
						className="flex rounded-lg bg-secondary/80 p-[3px]"
						role="group"
						aria-label="Tampilan laporan"
					>
						<button
							type="button"
							onClick={() => setView("grid")}
							aria-pressed={view === "grid"}
							className={`min-h-11 rounded-md px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors duration-[var(--duration-fast)] sm:min-h-0 ${
								view === "grid"
									? "bg-[var(--segment)] text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
									: "text-muted-foreground hover:text-foreground"
							}`}
						>
							Kisi
						</button>
						<button
							type="button"
							onClick={() => setView("list")}
							aria-pressed={view === "list"}
							className={`min-h-11 rounded-md px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors duration-[var(--duration-fast)] sm:min-h-0 ${
								view === "list"
									? "bg-[var(--segment)] text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
									: "text-muted-foreground hover:text-foreground"
							}`}
						>
							Daftar
						</button>
					</div>
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									variant="outline"
									size="sm"
									className="print:hidden"
								/>
							}
						>
							Ekspor
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<div className="px-2 py-1.5">
								<label
									htmlFor="export-periode"
									className="text-xs text-muted-foreground"
								>
									Bulan / Periode
								</label>
								<input
									id="export-periode"
									type="month"
									value={exportPeriode}
									onChange={(e) => setExportPeriode(e.target.value)}
									className="mt-1 flex h-9 w-full rounded-lg border border-transparent bg-secondary px-2.5 text-xs outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20"
								/>
							</div>
							<DropdownMenuItem onClick={exportPDF}>Rekap PDF</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setPresensiExportOpen(true)}>
								Presensi PDF
							</DropdownMenuItem>
							<DropdownMenuItem onClick={exportCSV}>CSV</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			{/* Student Search + Sort */}
			<div className="flex flex-col gap-2 print:hidden sm:flex-row sm:items-center sm:gap-3">
				<Input
					placeholder="Cari siswa..."
					value={studentSearch}
					onChange={(e) => setStudentSearch(e.target.value)}
					className="w-full sm:max-w-[240px]"
				/>
				<div className="flex w-full rounded-lg bg-secondary/80 p-[3px] sm:w-auto">
					{(["progres", "nama", "setoran"] as const).map((key) => (
						<button
							key={key}
							type="button"
							onClick={() => setStudentSort(key)}
							className={`min-h-11 flex-1 rounded-md px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors duration-[var(--duration-fast)] sm:min-h-0 sm:flex-none ${
								studentSort === key
									? "bg-[var(--segment)] text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
									: "text-muted-foreground hover:text-foreground"
							}`}
						>
							{key === "progres"
								? "Progres"
								: key === "nama"
									? "Nama"
									: "Setoran"}
						</button>
					))}
				</div>
			</div>

			{/* Student Cards */}
			<div className="grid gap-3 print:hidden grid-cols-[repeat(auto-fill,minmax(min(100%,15.5rem),1fr))]">
				{siswaList
					.filter((s) =>
						s.nama.toLowerCase().includes(studentSearch.toLowerCase()),
					)
					.sort((a, b) => {
						const ra = setoranList.filter((r) => r.siswaId === a.id).length;
						const rb = setoranList.filter((r) => r.siswaId === b.id).length;
						if (studentSort === "nama") return a.nama.localeCompare(b.nama);
						if (studentSort === "setoran") return rb - ra;
						return (
							calcProgress(
								b,
								setoranList.filter((r) => r.siswaId === b.id),
							).pct -
							calcProgress(
								a,
								setoranList.filter((r) => r.siswaId === a.id),
							).pct
						);
					})
					.slice(0, showAllStudents ? undefined : 12)
					.map((s) => {
						const recs = setoranList.filter((r) => r.siswaId === s.id);
						const p = calcProgress(s, recs);
						const lastRec = recs.sort((a, b) =>
							b.tanggal.localeCompare(a.tanggal),
						)[0];
						const lastGrade = lastRec?.status || "—";
						const [bg, fg] = getAvatarColors(s.nama);
						const initials = s.nama
							.split(" ")
							.map((w) => w[0])
							.join("")
							.slice(0, 2)
							.toUpperCase();
						return (
							<button
								key={s.id}
								onClick={() => setModalSiswa(s)}
							className="w-full rounded-2xl border bg-card p-4 text-left shadow-xs transition-[border-color,box-shadow,background-color] hover:border-primary/25 hover:bg-muted/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
							>
								<div className="flex items-center gap-3">
									<div
										className="flex size-10 items-center justify-center rounded-full text-sm font-bold shrink-0"
										style={{ background: bg, color: fg }}
									>
										{initials}
									</div>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold">{s.nama}</p>
										<p className="text-xs text-muted-foreground">
											{recs.length} setoran
										</p>
									</div>
									<span
										className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold shrink-0 ${
											GRADE_COLORS[lastGrade] ??
											"bg-muted text-muted-foreground"
										}`}
									>
										{lastGrade}
									</span>
								</div>
								<div className="mt-3">
									<div className="flex items-center justify-between text-xs text-muted-foreground">
										<span>Progres</span>
										<span>{p.pct}%</span>
									</div>
									<div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
										<div
											className="h-full rounded-full bg-primary transition-[width]"
											style={{ width: `${Math.min(p.pct, 100)}%` }}
										/>
									</div>
								</div>
							</button>
						);
					})}
			</div>
			{siswaList.filter((s) =>
				s.nama.toLowerCase().includes(studentSearch.toLowerCase()),
			).length > 12 &&
				!showAllStudents && (
					<button
						type="button"
						onClick={() => setShowAllStudents(true)}
						className="mt-3 w-full rounded-xl bg-muted/50 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted print:hidden"
					>
						Tampilkan Semua Siswa
					</button>
				)}

			{/* Monthly Insight Card */}
			<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
				<div className="flex items-start justify-between">
					<div>
						<h3 className="text-lg font-bold">
							Evaluasi Capaian{halaqahName ? ` ${halaqahName}` : ""}
						</h3>
						<p className="mt-1 text-sm text-muted-foreground">
							Ringkasan bulan{" "}
							{now.toLocaleDateString("id-ID", {
								month: "long",
								year: "numeric",
							})}
						</p>
					</div>
					<TooltipProvider delay={250}>
						<Tooltip>
							<TooltipTrigger
								render={
									<button
										type="button"
										className={`relative rounded-full border px-3 py-1 text-xs font-bold after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${statusColor}`}
									/>
								}
							>
								{statusLabel}
							</TooltipTrigger>
							<TooltipContent className="max-w-sm">
								{attentionReasons.length > 0
									? attentionReasons.join(" · ")
									: "Tidak ada indikator perhatian dari data bulan ini."}
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</div>
				{/* Touch screens have no hover, so the tooltip's reasons would never be seen there. */}
				{attentionReasons.length > 0 && (
					<ul className="mt-3 space-y-1 text-[0.8125rem] text-muted-foreground sm:hidden">
						{attentionReasons.map((reason) => (
							<li key={reason} className="flex gap-2">
								<span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-system-orange" />
								{reason}
							</li>
						))}
					</ul>
				)}
				<div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
					<div>
						<p className="text-2xl font-bold">{monthlySetoran.length}</p>
						<p className="text-xs text-muted-foreground">Setoran Bulan Ini</p>
					</div>
					<div>
						<p className="text-2xl font-bold">{juzCompleted}</p>
						<p className="text-xs text-muted-foreground">Juz Selesai</p>
					</div>
					<div>
						<p className="text-2xl font-bold">{topGrade}</p>
						<p className="text-xs text-muted-foreground">Nilai Tertinggi</p>
					</div>
					<div>
						<p className="text-2xl font-bold">{avgProgress}%</p>
						<p className="text-xs text-muted-foreground">Rata-rata Progres</p>
					</div>
				</div>
			</div>

			{/* Filter by Siswa */}
			<div className="-mx-4 flex min-w-0 scroll-pl-4 snap-x gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:w-full md:max-w-full md:px-0 print:hidden [&::-webkit-scrollbar]:hidden">
				<button
					onClick={() => setSelectedSiswa(null)}
					className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors md:min-h-0 ${
						!selectedSiswa
							? "bg-primary text-primary-foreground"
							: "bg-muted text-muted-foreground hover:bg-muted/80"
					}`}
				>
					Semua Siswa
				</button>
				{siswaList.map((s) => (
					<button
						key={s.id}
						onClick={() => setSelectedSiswa(s.id)}
						className={`min-h-11 shrink-0 snap-start whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors md:min-h-0 ${
							selectedSiswa === s.id
								? "bg-primary text-primary-foreground"
								: "bg-muted text-muted-foreground hover:bg-muted/80"
						}`}
					>
						{s.nama}
					</button>
				))}
			</div>

			{/* Charts Row */}
			<div className="grid gap-4 lg:grid-cols-2">
				{/* Pie Chart */}
				<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
					<h3 className="mb-4 text-base font-semibold">Status Bulan Ini</h3>
					{pieData.length > 0 ? (
						<ResponsiveContainer width="100%" height={200}>
							<PieChart>
								<Pie
									data={pieData}
									cx="50%"
									cy="50%"
									innerRadius={50}
									outerRadius={80}
									paddingAngle={4}
									dataKey="value"
								>
									{pieData.map((_, i) => (
										<Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
									))}
								</Pie>
								<ChartTooltip />
							</PieChart>
						</ResponsiveContainer>
					) : (
						<p className="py-8 text-center text-sm text-muted-foreground">
							Belum ada data
						</p>
					)}
					<div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
						{pieData.map((d, i) => (
							<div key={d.name} className="flex items-center gap-2">
								<div
									className="size-3 rounded-full"
									style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
								/>
								<span className="text-xs text-muted-foreground">
									{d.name} ({d.value})
								</span>
							</div>
						))}
					</div>
				</div>

				{/* Weekly Trend */}
				<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
					<h3 className="mb-4 text-base font-semibold">Tren Mingguan</h3>
					{weeklyTrend.length > 0 ? (
						<ResponsiveContainer width="100%" height={200}>
							<BarChart data={weeklyTrend}>
								<CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
								<XAxis dataKey="day" className="text-xs" />
								<YAxis className="text-xs" />
								<ChartTooltip
									contentStyle={{
										borderRadius: "0.75rem",
										border: "1px solid var(--border)",
										background: "var(--card)",
										fontSize: "0.875rem",
									}}
								/>
								<Bar
									dataKey="count"
									fill="var(--chart-1)"
									radius={[6, 6, 0, 0]}
								/>
							</BarChart>
						</ResponsiveContainer>
					) : (
						<p className="py-8 text-center text-sm text-muted-foreground">
							Belum ada data
						</p>
					)}
				</div>
			</div>

			{/* Setoran List */}
			<div className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)]">
				<h3 className="mb-4 text-base font-semibold">
					Riwayat Setoran ({filteredSetoran.length})
				</h3>
				{filteredSetoran.length > 0 ? (
					view === "grid" ? (
						<div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]">
							{filteredSetoran
								.sort((a, b) => b.tanggal.localeCompare(a.tanggal))
								.slice(0, riwayatPage * RIWAYAT_PER_PAGE)
								.map((r) => {
									const siswaName =
										siswaList.find((s) => s.id === r.siswaId)?.nama ?? "?";
									return (
										<div
											key={r.id}
											className="rounded-xl border p-3 transition-colors hover:bg-muted/30"
										>
										<div className="flex items-start justify-between gap-3">
											<div className="min-w-0 space-y-0.5">
												<p className="truncate text-sm font-semibold">{siswaName}</p>
												<p className="text-xs font-medium text-primary">{r.type}</p>
												<p className="text-xs text-muted-foreground">
													{surahDisplay(r)} · Ayat {r.ayatAwal}–{r.ayatAkhir}
												</p>
											</div>
												<div className="flex items-center gap-1.5">
													<span
														className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
															GRADE_COLORS[r.status] ?? ""
														}`}
													>
														{r.status}
													</span>
													<button
														type="button"
														onClick={() => setSetoranToDelete(r.id)}
														className="-m-2 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive active:bg-destructive/15 sm:m-0 sm:size-7"
														title="Hapus"
														aria-label={`Hapus setoran ${siswaList.find((x) => x.id === r.siswaId)?.nama ?? ""}`.trim()}
													>
														✕
													</button>
												</div>
											</div>
										<div className="mt-2 flex items-center justify-end">
												<span className="text-xs text-muted-foreground">
													{fmtDate(r.tanggal)}
												</span>
											</div>
										</div>
									);
								})}
						</div>
					) : (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-xs text-muted-foreground">
										<th className="pb-2 pr-4">Tanggal</th>
										<th className="pb-2 pr-4">Siswa</th>
										<th className="pb-2 pr-4">Jenis</th>
										<th className="pb-2 pr-4">Setoran</th>
										<th className="pb-2 pr-4">Status</th>
										<th className="pb-2" />
									</tr>
								</thead>
								<tbody>
									{filteredSetoran
										.sort((a, b) => b.tanggal.localeCompare(a.tanggal))
										.slice(0, riwayatPage * RIWAYAT_PER_PAGE)
										.map((r) => (
											<tr key={r.id} className="border-b border-border/50">
												<td className="py-2 pr-4">{fmtDate(r.tanggal)}</td>
												<td className="py-2 pr-4 font-semibold">
													{siswaList.find((s) => s.id === r.siswaId)?.nama ??
														"?"}
												</td>
												<td className="py-2 pr-4 font-bold text-primary">
													{r.type}
												</td>
												<td className="py-2 pr-4">
													{surahDisplay(r)} ({r.ayatAwal}–{r.ayatAkhir})
												</td>
												<td className="py-2 pr-4">
													<span
														className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
															GRADE_COLORS[r.status] ?? ""
														}`}
													>
														{r.status}
													</span>
												</td>
												<td className="py-2">
													<button
														type="button"
														onClick={() => setSetoranToDelete(r.id)}
														className="inline-flex size-8 items-center justify-center rounded text-xs text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive"
														title="Hapus"
														aria-label={`Hapus setoran ${siswaList.find((x) => x.id === r.siswaId)?.nama ?? ""}`.trim()}
													>
														✕
													</button>
												</td>
											</tr>
										))}
								</tbody>
							</table>
						</div>
					)
				) : (
					<p className="py-8 text-center text-sm text-muted-foreground">
						Belum ada riwayat setoran
					</p>
				)}
				{filteredSetoran.length > 0 &&
					riwayatPage * RIWAYAT_PER_PAGE < filteredSetoran.length && (
						<div className="mt-3 flex items-center justify-center gap-2">
							{riwayatPage > 1 && (
								<button
									type="button"
									onClick={() => setRiwayatPage((p) => p - 1)}
									className="rounded-xl bg-muted/50 px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted"
								>
									Sebelumnya
								</button>
							)}
							<button
								type="button"
								onClick={() => setRiwayatPage((p) => p + 1)}
								className="rounded-xl bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
							>
								Muat Lebih
							</button>
						</div>
					)}
			</div>

			{/* Student Modal */}
			<StudentModal
				open={!!modalSiswa}
				onOpenChange={(o) => {
					if (!o) setModalSiswa(null);
				}}
				siswa={modalSiswa}
				setoranList={setoranList.filter((r) => r.siswaId === modalSiswa?.id)}
			/>

			{/* PDF Preview */}
			<PdfPreviewDialog
				open={previewOpen}
				onOpenChange={setPreviewOpen}
				payload={{ type: "laporan", periode: exportPeriode }}
				filename={`Laporan_${localDateString()}.pdf`}
			/>

			{/* Presensi Export */}
			<PresensiExportDialog
				open={presensiExportOpen}
				onOpenChange={setPresensiExportOpen}
			/>

			<AlertDialog
				open={setoranToDelete !== null}
				onOpenChange={(o) => !o && setSetoranToDelete(null)}
			>
				<AlertDialogContent size="sm">
					<AlertDialogHeader>
						<AlertDialogTitle>Hapus setoran ini?</AlertDialogTitle>
						<AlertDialogDescription>
							Riwayat setoran ini akan dihapus dan tidak dapat dipulihkan.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel onClick={() => setSetoranToDelete(null)}>
							Batal
						</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							onClick={() => {
								const id = setoranToDelete;
								setSetoranToDelete(null);
								if (id) deleteSetoran(id);
							}}
						>
							Hapus setoran
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

function getWeeklyTrend(setoran: Setoran[]) {
	const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
	const now = new Date();
	const weekAgo = new Date(now);
	weekAgo.setDate(weekAgo.getDate() - 6);

	const counts: Record<string, number> = {};
	for (let i = 0; i < 7; i++) {
		const d = new Date(weekAgo);
		d.setDate(d.getDate() + i);
		counts[localDateString(d)] = 0;
	}

	setoran.forEach((r) => {
		if (r.tanggal in counts) counts[r.tanggal]++;
	});

	return Object.entries(counts).map(([date, count]) => {
		const d = new Date(`${date}T00:00:00`);
		return { day: days[d.getDay()], count };
	});
}

function fmtDate(date: string) {
	return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
		day: "numeric",
		month: "short",
	});
}

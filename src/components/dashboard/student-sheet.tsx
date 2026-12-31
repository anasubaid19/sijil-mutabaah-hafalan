import { ArrowRight01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { MAP_HASH } from "@/components/hafalan-map-section";
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetDescription,
	SheetTitle,
} from "@/components/ui/sheet";
import type { PresensiStatus } from "@/lib/attendance";
import { type DashboardStudent, positionLabel } from "@/lib/dashboard";
import { formatAmount } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { AttendanceButtons } from "./attendance-buttons";
import { ProgressBar, progressLabel } from "./progress-card";
import { formSearch, ziyadahHint } from "./record-links";

const ACTION =
	"flex min-h-16 items-center justify-between gap-3 rounded-lg px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80";

function lastSummary({ last }: DashboardStudent): string {
	if (!last) return "Belum pernah setor";
	const date = new Date(`${last.tanggal}T00:00:00`).toLocaleDateString(
		"id-ID",
		{ day: "numeric", month: "short", year: "numeric" },
	);
	return `Terakhir ${positionLabel(last)} · ${date} · ${last.status}`;
}

type Props = {
	student: DashboardStudent | null;
	open: boolean;
	status: string | undefined;
	onOpenChange: (open: boolean) => void;
	onMark: (siswaId: string, status: PresensiStatus) => void;
};

export function StudentSheet({
	student,
	open,
	status,
	onOpenChange,
	onMark,
}: Props) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			{student && (
				<SheetContent
					side="bottom"
					showCloseButton={false}
					className="max-h-[90dvh] data-[side=bottom]:rounded-t-lg gap-5 overflow-y-auto bg-card px-4 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))]"
				>
					<div className="flex items-start justify-between gap-2">
						<div className="min-w-0">
							<SheetTitle className="text-xl font-bold tracking-tight">
								{student.nama}
							</SheetTitle>
							<SheetDescription className="mt-0.5 text-[0.8125rem] text-dash-muted">
								{lastSummary(student)}
							</SheetDescription>
						</div>
						<SheetClose
							aria-label="Tutup"
							className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-dash-muted focus-visible:outline-2 focus-visible:outline-primary"
						>
							<HugeiconsIcon icon={Cancel01Icon} className="size-5" />
						</SheetClose>
					</div>

					<div className="space-y-2">
						<div className="flex justify-between gap-3 text-[0.8125rem] tabular-nums text-dash-muted">
							<span>
								{student.progress.noTarget
									? `${formatAmount(student.progress.current)} ${student.progress.unit.toLowerCase()} terhafal`
									: progressLabel(student.progress)}
							</span>
							<span>{student.recitedAyat} ayat disetor</span>
						</div>
						{!student.progress.noTarget && (
							<ProgressBar pct={student.progress.pct} />
						)}
					</div>

					<div className="grid gap-2.5">
						<h3 className="text-[0.8125rem] text-dash-muted">Catat setoran</h3>
						<Link
							to="/ziyadah"
							search={formSearch(student)}
							className={cn(ACTION, "bg-primary text-primary-foreground")}
						>
							<span className="min-w-0">
								<span className="block text-base font-semibold">Ziyadah</span>
								<span className="block text-[0.8125rem]">
									{ziyadahHint(student)}
								</span>
							</span>
							<HugeiconsIcon icon={ArrowRight01Icon} className="size-5 shrink-0" />
						</Link>
						<Link
							to="/murajaah"
							search={formSearch(student)}
							className={cn(ACTION, "border border-dash-control")}
						>
							<span className="min-w-0">
								<span className="block text-base font-semibold">Murajaah</span>
								<span className="block text-[0.8125rem] text-dash-muted">
									Ulangi hafalan yang sudah disetor
								</span>
							</span>
							<HugeiconsIcon icon={ArrowRight01Icon} className="size-5 shrink-0" />
						</Link>
					</div>

					<div className="grid gap-2.5">
						<h3 className="text-[0.8125rem] text-dash-muted">
							Presensi hari ini
						</h3>
						<AttendanceButtons
							name={student.nama}
							status={status}
							size="full"
							onChange={(next) => onMark(student.id, next)}
						/>
					</div>

					<Link
						to="/murajaah"
						search={{ siswa: student.id }}
						hash={MAP_HASH}
						className="flex min-h-11 items-center justify-center rounded-lg text-[0.9375rem] font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary"
					>
						Lihat riwayat dan peta hafalan
					</Link>
				</SheetContent>
			)}
		</Sheet>
	);
}

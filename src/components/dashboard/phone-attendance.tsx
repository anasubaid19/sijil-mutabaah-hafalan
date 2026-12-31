import { PRESENSI_STATUSES } from "@/lib/attendance";
import { AttendanceButtons } from "./attendance-buttons";
import type { DashboardViewProps } from "./types";

type Props = DashboardViewProps & { onStartSetoran: () => void };

export function PhoneAttendance({
	students,
	statusOf,
	unmarked,
	hasMarks,
	isSavingAll,
	counts,
	onMark,
	onMarkRest,
	onReset,
	onStartSetoran,
}: Props) {
	const isComplete = unmarked === 0;
	return (
		<section aria-labelledby="attendance-heading">
			<h2
				id="attendance-heading"
				className="text-[0.9375rem] font-semibold tabular-nums"
			>
				{isComplete ? "Semua sudah ditandai" : `${unmarked} belum ditandai`}
			</h2>
			<div className="flex items-end justify-between gap-2">
				<button
					type="button"
					onClick={onReset}
					disabled={!hasMarks || isSavingAll}
					className="-ml-2 min-h-11 rounded-lg px-2 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:text-dash-muted disabled:opacity-60"
				>
					Atur ulang
				</button>
				<div
					aria-hidden
					className="flex shrink-0 gap-1 pr-2 pb-1 text-center text-xs text-dash-muted min-[360px]:pr-2.5"
				>
					{PRESENSI_STATUSES.map((status) => (
						<span key={status} className="w-11">
							{status}
						</span>
					))}
				</div>
			</div>

			<ul className="rounded-2xl bg-card">
				{students.map((student) => (
					<li
						key={student.id}
						className="relative flex min-h-14 items-center justify-between gap-2 py-1.5 pr-2 pl-3 not-first:before:absolute not-first:before:inset-x-4 not-first:before:top-0 not-first:before:border-t not-first:before:border-dash-line min-[360px]:pr-2.5 min-[360px]:pl-4"
					>
						<span className="line-clamp-2 min-w-0 break-words text-sm leading-[1.15rem] font-medium min-[360px]:text-[0.9375rem]">
							{student.nama}
						</span>
						<AttendanceButtons
							name={student.nama}
							status={statusOf(student.id)}
							size="touch"
							disabled={isSavingAll}
							onChange={(status) => onMark(student.id, status)}
						/>
					</li>
				))}
			</ul>

			<div className="sticky bottom-[calc(49px+env(safe-area-inset-bottom))] z-10 -mx-4 bg-background px-4 py-2.5">
				<button
					type="button"
					onClick={isComplete ? onStartSetoran : onMarkRest}
					disabled={isSavingAll}
					className="h-12 w-full rounded-[0.875rem] bg-primary text-base font-semibold tabular-nums text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80 disabled:opacity-60"
				>
					{isSavingAll
						? "Menyimpan..."
						: !isComplete
							? `Tandai ${unmarked} sisanya hadir`
							: counts.sudah > 0
								? "Lanjutkan setoran"
								: "Mulai setoran"}
				</button>
			</div>
		</section>
	);
}

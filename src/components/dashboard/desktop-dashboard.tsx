import { Button } from "@/components/ui/button";
import { DesktopList } from "./desktop-list";
import { ProgressCard } from "./progress-card";
import { RecentCard } from "./recent-card";
import { SessionCells, sessionHeadline } from "./session-cells";
import { SetoranChart } from "./setoran-chart";
import type { DashboardViewProps } from "./types";

export function DesktopDashboard(props: DashboardViewProps) {
	const { data, today, counts, unmarked, isSavingAll, students } = props;
	return (
		<div className="@container/page space-y-5">
			<section className="rounded-lg bg-card p-5">
				<div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
					<div>
						<h2 className="text-[1.625rem] leading-8 font-bold tracking-tight">
							{sessionHeadline(counts)}
						</h2>
						<p className="mt-0.5 text-sm text-dash-muted">
							{counts.sudah} dari {students.length} siswa sudah setor hari ini
						</p>
					</div>
					<div className="flex items-center gap-5">
						<div className="text-right text-sm tabular-nums">
							<p className="font-medium">{props.attendanceText}</p>
							<p className="text-[0.8125rem] text-dash-muted">
								{unmarked > 0
									? `${unmarked} belum ditandai`
									: "Semua sudah ditandai"}
							</p>
						</div>
						{unmarked > 0 && (
							<Button
								variant="outline"
								className="rounded-lg"
								onClick={props.onMarkRest}
								disabled={isSavingAll}
							>
								{isSavingAll
									? "Menyimpan..."
									: `Tandai ${unmarked} sisanya hadir`}
							</Button>
						)}
					</div>
				</div>
				<SessionCells counts={counts} className="h-5" />
			</section>

			<div className="grid items-start gap-5 @[66rem]/page:grid-cols-[minmax(0,1fr)_20.75rem]">
				<DesktopList {...props} />
				<div className="grid items-start gap-5 @[40rem]/page:grid-cols-2 @[56rem]/page:grid-cols-3 @[66rem]/page:grid-cols-1">
					<RecentCard
						records={data.todayRecords}
						students={data.students}
						onShowAll={() => props.onFilter("sudah")}
					/>
					<SetoranChart week={data.week} month={data.month} today={today} />
					<ProgressCard students={data.students} />
				</div>
			</div>
		</div>
	);
}

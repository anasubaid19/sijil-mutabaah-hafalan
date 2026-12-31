import { type DashboardStudent, recordLabel, type SetoranRow } from "@/lib/dashboard";
import { isWeakGrade } from "@/lib/grades";
import { cn } from "@/lib/utils";

const VISIBLE_RECORDS = 5;

type Props = {
	records: SetoranRow[];
	students: DashboardStudent[];
	onShowAll: () => void;
};

export function RecentCard({ records, students, onShowAll }: Props) {
	const names = new Map(students.map((s) => [s.id, s.nama]));
	return (
		<section aria-labelledby="recent-heading" className="rounded-2xl bg-card p-5">
			<div className="flex items-baseline justify-between gap-3">
				<h2 id="recent-heading" className="text-base font-semibold">
					Baru saja setor
				</h2>
				{records.length > 0 && (
					<button
						type="button"
						onClick={onShowAll}
						className="-m-2.5 shrink-0 rounded-lg p-2.5 text-[0.8125rem] font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
					>
						Lihat semua
					</button>
				)}
			</div>
			{records.length === 0 ? (
				<p className="mt-3 text-sm text-dash-muted">
					Belum ada setoran hari ini. Setoran yang Anda simpan muncul di sini.
				</p>
			) : (
				<ul className="mt-4 space-y-4">
					{records.slice(0, VISIBLE_RECORDS).map((record) => (
						<li key={record.id} className="flex items-baseline justify-between gap-3">
							<div className="min-w-0">
								<p className="truncate text-sm font-medium">
									{names.get(record.siswaId)}
								</p>
								<p className="truncate text-[0.8125rem] text-dash-muted">
									{record.type} · {recordLabel(record)}
								</p>
							</div>
							<span
								className={cn(
									"shrink-0 text-[0.8125rem]",
									isWeakGrade(record.status)
										? "text-dash-sakit-ink"
										: "text-dash-muted",
								)}
							>
								{record.status}
							</span>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

import { Link } from "@tanstack/react-router";
import type { DashboardStudent } from "@/lib/dashboard";
import { formatAmount, type ProgressResult } from "@/lib/progress";

const VISIBLE_STUDENTS = 5;

export const progressLabel = ({ current, target, unit }: ProgressResult) =>
	`${formatAmount(current)}/${target} ${unit.toLowerCase()}`;

export function ProgressBar({ pct }: { pct: number }) {
	return (
		<div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-dash-segment">
			<div
				className="h-full origin-left rounded-full bg-primary"
				style={{ width: `${pct}%`, minWidth: pct > 0 ? 3 : 0 }}
			/>
		</div>
	);
}

export function ProgressCard({ students }: { students: DashboardStudent[] }) {
	const leading = students
		.filter((s) => !s.progress.noTarget)
		.sort((a, b) => b.progress.pct - a.progress.pct)
		.slice(0, VISIBLE_STUDENTS);

	return (
		<section
			aria-labelledby="progress-heading"
			className="rounded-lg bg-card p-4 md:p-5"
		>
			<div className="flex items-baseline justify-between gap-3">
				<h2 id="progress-heading" className="text-base font-semibold">
					Progres menuju target
				</h2>
				<Link
					to="/laporan"
					className="-m-2.5 shrink-0 rounded-lg p-2.5 text-[0.8125rem] font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
				>
					Lihat semua
				</Link>
			</div>
			{leading.length === 0 ? (
				<p className="mt-3 text-sm text-dash-muted">
					Belum ada siswa yang punya target. Atur target di Manajemen Data.
				</p>
			) : (
				<ul className="mt-4 space-y-4">
					{leading.map(({ id, nama, progress }) => (
						<li key={id}>
							<div className="mb-1.5 flex items-baseline justify-between gap-3">
								<span className="truncate text-sm">{nama}</span>
								<span className="shrink-0 text-[0.8125rem] tabular-nums text-dash-muted">
									{progressLabel(progress)}
								</span>
							</div>
							<ProgressBar pct={progress.pct} />
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
	hasStudents: boolean;
	hasAttendanceToday: boolean;
	hasSetoran: boolean;
};

type Step = {
	title: string;
	detail: string;
	done: boolean;
	to: "/manajemen-data" | "/presensi" | "/ziyadah" | "/laporan";
	hash?: string;
	cta: string;
};

/** First-run guide on Beranda. Each step's "done" comes from real data, not a stored flag. */
export function GettingStarted({ hasStudents, hasAttendanceToday, hasSetoran }: Props) {
	const steps: Step[] = [
		{
			title: "Tambahkan siswa halaqah",
			detail: "Nama dan target hafalan tiap siswa.",
			done: hasStudents,
			to: "/manajemen-data",
			hash: "kelola-siswa",
			cta: "Tambah siswa",
		},
		{
			title: "Isi presensi hari ini",
			detail: "Satu ketukan per siswa: Hadir, Izin, Sakit, atau Alpha.",
			done: hasAttendanceToday,
			to: "/presensi",
			cta: "Buka presensi",
		},
		{
			title: "Catat setoran pertama",
			detail: "Pilih ayat langsung dari mushaf, lalu beri penilaian.",
			done: hasSetoran,
			to: "/ziyadah",
			cta: "Catat setoran",
		},
	];
	const nextIndex = steps.findIndex((step) => !step.done);
	const doneCount = steps.filter((step) => step.done).length;

	return (
		<section
			aria-labelledby="getting-started-heading"
			className="rounded-2xl bg-card p-5 shadow-[var(--shadow-surface)] sm:p-6"
		>
			<div className="flex items-baseline justify-between gap-3">
				<h2 id="getting-started-heading" className="text-lg font-semibold">
					Mulai di sini
				</h2>
				<span className="text-xs tabular-nums text-muted-foreground">
					{doneCount} dari {steps.length} selesai
				</span>
			</div>
			<p className="mt-1 text-sm text-muted-foreground">
				Tiga langkah sampai laporan hafalan pertama siap.
			</p>

			<ol className="mt-5 space-y-1">
				{steps.map((step, i) => {
					const isNext = i === nextIndex;
					return (
						<li
							key={step.title}
							className={cn(
								"flex items-center gap-3 rounded-xl px-3 py-3",
								isNext && "bg-primary/[0.06] ring-1 ring-primary/15",
							)}
						>
							<span
								aria-hidden
								className={cn(
									"flex size-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold",
									step.done
										? "bg-system-green/15 text-system-green"
										: isNext
											? "bg-primary text-primary-foreground"
											: "bg-muted text-muted-foreground",
								)}
							>
								{step.done ? (
									<HugeiconsIcon icon={Tick02Icon} className="size-4" strokeWidth={2.2} />
								) : (
									i + 1
								)}
							</span>
							<div className="min-w-0 flex-1">
								<p
									className={cn(
										"text-[0.9375rem] font-medium",
										step.done && "text-muted-foreground line-through decoration-muted-foreground/40",
									)}
								>
									{step.title}
									<span className="sr-only">{step.done ? " (selesai)" : ""}</span>
								</p>
								{!step.done && (
									<p className="text-[0.8125rem] text-muted-foreground">{step.detail}</p>
								)}
							</div>
							{!step.done && (
								<Link
									to={step.to}
									hash={step.hash}
									className={cn(
										buttonVariants({ size: "sm", variant: isNext ? "default" : "ghost" }),
										"shrink-0",
									)}
								>
									{step.cta}
								</Link>
							)}
						</li>
					);
				})}
			</ol>
		</section>
	);
}

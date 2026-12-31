import { useState } from "react";
import { axisMax, type DayCount } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { Segmented } from "./segmented";

type Range = "minggu" | "bulan";

const RANGES = [
	{ id: "minggu", label: "Minggu" },
	{ id: "bulan", label: "Bulan" },
] as const;

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
	new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", options);

const totalOf = (day: DayCount) => day.ziyadah + day.murajaah;

function axisLabel(date: string, range: Range): string {
	if (range === "minggu") return format(date, { weekday: "short" });
	const day = Number(date.slice(-2));
	return day % 7 === 1 ? String(day) : "";
}

type Props = { week: DayCount[]; month: DayCount[]; today: string };

export function SetoranChart({ week, month, today }: Props) {
	const [range, setRange] = useState<Range>("minggu");
	const [activeDate, setActiveDate] = useState<string | null>(null);
	const days = range === "minggu" ? week : month;
	const top = axisMax(Math.max(...days.map(totalOf)));
	const active = days.find((day) => day.date === activeDate);
	const total = days.reduce((sum, day) => sum + totalOf(day), 0);
	const title =
		range === "minggu"
			? "Setoran 7 hari"
			: `Setoran ${format(today, { month: "long" })}`;

	return (
		<section aria-label={title} className="rounded-lg bg-card p-4 md:p-5">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<h2 className="text-base font-semibold">{title}</h2>
					<p className="text-[0.8125rem] tabular-nums text-dash-muted">
						{active
							? `${format(active.date, { day: "numeric", month: "short" })}: ${active.ziyadah} ziyadah, ${active.murajaah} murajaah`
							: `${total} setoran`}
					</p>
				</div>
				<Segmented
					label="Rentang grafik"
					value={range}
					options={RANGES}
					onChange={(next) => {
						setRange(next);
						setActiveDate(null);
					}}
				/>
			</div>
			<div
				aria-hidden
				className="mt-2 flex gap-4 text-xs text-dash-muted [&>span]:flex [&>span]:items-center [&>span]:gap-1.5"
			>
				<span>
					<i className="size-2.5 rounded-[3px] bg-primary" />
					Ziyadah
				</span>
				<span>
					<i className="size-2.5 rounded-[3px] bg-dash-waiting" />
					Murajaah
				</span>
			</div>

			<div
				aria-hidden
				className="mt-4 flex gap-2 text-xs tabular-nums text-dash-muted"
				onPointerLeave={() => setActiveDate(null)}
			>
				<div className="relative h-38 w-5 shrink-0 text-right leading-none">
					{[1, 0.5, 0].map((part) => (
						<span
							key={part}
							className="absolute right-0 -translate-y-1/2"
							style={{ top: `${(1 - part) * 100}%` }}
						>
							{top * part}
						</span>
					))}
				</div>
				<div className="relative flex min-w-0 flex-1">
					{[0, 25, 50, 75, 100].map((position) => (
						<span
							key={position}
							className="absolute inset-x-0 border-t border-dash-line"
							style={{ top: `calc(9.5rem * ${position / 100})` }}
						/>
					))}
					{days.map((day) => (
						<div
							key={day.date}
							className="relative min-w-0 flex-1"
							onPointerEnter={() => setActiveDate(day.date)}
							onPointerDown={() => setActiveDate(day.date)}
						>
							<div
								className={cn(
									"mx-auto flex h-38 w-[55%] max-w-7 flex-col justify-end",
									range === "bulan" && "w-[70%]",
									active && active !== day && "opacity-45",
								)}
							>
								<div
									className="rounded-t-[2px] bg-dash-waiting"
									style={{ height: `${(day.murajaah / top) * 100}%` }}
								/>
								<div
									className={cn(
										"bg-primary",
										day.ziyadah > 0 && day.murajaah > 0
											? "border-t-2 border-card"
											: "rounded-t-[2px]",
									)}
									style={{ height: `${(day.ziyadah / top) * 100}%` }}
								/>
							</div>
							<p
								className={cn(
									"mt-2 flex h-4 justify-center whitespace-nowrap leading-4",
									day.date === today && "font-semibold text-foreground",
								)}
							>
								{axisLabel(day.date, range)}
							</p>
						</div>
					))}
				</div>
			</div>

			{/* Safari still paints the caption of a table that is itself sr-only. */}
			<div className="sr-only">
				<table>
					<caption>{title}</caption>
					<thead>
						<tr>
							<th scope="col">Tanggal</th>
							<th scope="col">Ziyadah</th>
							<th scope="col">Murajaah</th>
						</tr>
					</thead>
					<tbody>
						{days.map((day) => (
							<tr key={day.date}>
								<th scope="row">
									{format(day.date, { day: "numeric", month: "long" })}
								</th>
								<td>{day.ziyadah}</td>
								<td>{day.murajaah}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}

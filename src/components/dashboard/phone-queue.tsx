import { useState } from "react";
import {
	type DashboardStudent,
	daysAgoLabel,
	isLongWait,
	positionLabel,
} from "@/lib/dashboard";
import { isWeakGrade } from "@/lib/grades";
import { cn } from "@/lib/utils";
import { FilterChips } from "./filter-chips";
import { studentsFor } from "./list-students";
import { ProgressCard } from "./progress-card";
import { SessionCells, sessionHeadline } from "./session-cells";
import { SetoranChart } from "./setoran-chart";
import { StudentSheet } from "./student-sheet";
import type { DashboardViewProps } from "./types";

const FIRST_ROWS = 8;

const EMPTY = {
	menunggu: [
		"Tidak ada yang menunggu",
		"Semua siswa yang hadir sudah setor hari ini.",
	],
	sudah: [
		"Belum ada setoran hari ini",
		"Ketuk Menunggu, lalu pilih siswa untuk mulai.",
	],
	absen: [
		"Tidak ada yang absen",
		"Siswa Izin, Sakit, atau Alpha muncul di sini.",
	],
	semua: ["Belum ada siswa", "Tambahkan siswa di Manajemen Data."],
} as const;

export function PhoneQueue(props: DashboardViewProps) {
	const { data, today, groups, counts, filter, statusOf } = props;
	const [showAll, setShowAll] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [isSheetOpen, setIsSheetOpen] = useState(false);

	const list = studentsFor(filter, groups);
	const rows = showAll ? list : list.slice(0, FIRST_ROWS);
	const doneIds = new Set(groups.sudah.map((s) => s.id));
	const nextId = groups.menunggu[0]?.id;

	return (
		<div className="space-y-4">
			<section className="space-y-2.5">
				<div className="rounded-2xl bg-card p-4">
					<h2 className="mb-2.5 text-lg leading-6 font-bold tracking-tight">
						{sessionHeadline(counts)}
					</h2>
					<SessionCells counts={counts} />
				</div>
				<FilterChips
					short
					value={filter}
					counts={counts}
					onChange={(next) => {
						setShowAll(false);
						props.onFilter(next);
					}}
				/>
				<div className="overflow-hidden rounded-2xl bg-card">
					{rows.length === 0 ? (
						<div className="px-4 py-9 text-center">
							<p className="font-semibold">{EMPTY[filter][0]}</p>
							<p className="mt-1 text-[0.8125rem] text-dash-muted">
								{EMPTY[filter][1]}
							</p>
						</div>
					) : (
						<ul className="divide-y divide-dash-line px-4">
							{rows.map((student) => (
								<li key={student.id}>
									<StudentRow
										student={student}
										today={today}
										isDone={doneIds.has(student.id)}
										isNext={student.id === nextId}
										absence={absenceOf(statusOf(student.id))}
										onOpen={() => {
											setSelectedId(student.id);
											setIsSheetOpen(true);
										}}
									/>
								</li>
							))}
						</ul>
					)}
					{list.length > FIRST_ROWS && (
						<button
							type="button"
							onClick={() => setShowAll(!showAll)}
							className="mx-4 h-12 w-[calc(100%-2rem)] border-t border-dash-line text-[0.9375rem] font-semibold text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
						>
							{showAll
								? "Tampilkan lebih sedikit"
								: `Tampilkan ${list.length - FIRST_ROWS} siswa lagi`}
						</button>
					)}
				</div>
			</section>

			<SetoranChart week={data.week} month={data.month} today={today} />
			<ProgressCard students={data.students} />

			<StudentSheet
				student={data.students.find((s) => s.id === selectedId) ?? null}
				open={isSheetOpen}
				status={selectedId ? statusOf(selectedId) : undefined}
				onOpenChange={setIsSheetOpen}
				onMark={props.onMark}
			/>
		</div>
	);
}

const absenceOf = (status: string | undefined) =>
	status && status !== "Hadir" ? status : null;

type RowProps = {
	student: DashboardStudent;
	today: string;
	isDone: boolean;
	isNext: boolean;
	absence: string | null;
	onOpen: () => void;
};

function StudentRow({
	student: { nama, last },
	today,
	isDone,
	isNext,
	absence,
	onOpen,
}: RowProps) {
	const isLate = last ? isLongWait(last.tanggal, today) : false;
	return (
		<button
			type="button"
			aria-haspopup="dialog"
			onClick={onOpen}
			className="flex min-h-[4.125rem] w-full items-center gap-3 py-2.5 text-left focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-primary active:opacity-70"
		>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-base font-medium">{nama}</span>
				<span className="flex justify-between gap-2 text-[0.8125rem] text-dash-muted">
					<span className="truncate">
						{last ? positionLabel(last) : "Belum pernah setor"}
						{last && isWeakGrade(last.status) && (
							<span className="text-dash-sakit-ink"> · {last.status}</span>
						)}
					</span>
					{last && !isDone && (
						<span
							className={cn(
								"shrink-0",
								isLate && "font-semibold text-dash-sakit-ink",
							)}
						>
							{daysAgoLabel(last.tanggal, today)}
						</span>
					)}
				</span>
			</span>
			{isDone || absence ? (
				<span className="shrink-0 text-sm font-medium text-dash-muted">
					{isDone ? "Sudah setor" : absence}
				</span>
			) : (
				<span
					className={cn(
						"grid h-11 w-[4.5rem] shrink-0 place-items-center rounded-xl text-[0.9375rem] font-semibold",
						isNext
							? "bg-primary text-primary-foreground"
							: "bg-dash-tint text-dash-tint-ink",
					)}
				>
					Setor
				</span>
			)}
		</button>
	);
}

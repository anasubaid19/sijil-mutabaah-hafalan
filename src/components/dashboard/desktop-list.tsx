import {
	Cancel01Icon,
	MoreHorizontalCircle01Icon,
	Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { MAP_HASH } from "@/components/hafalan-map-section";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	type DashboardStudent,
	daysAgoLabel,
	isLongWait,
	positionLabel,
} from "@/lib/dashboard";
import { isWeakGrade } from "@/lib/grades";
import { cn } from "@/lib/utils";
import { AttendanceButtons } from "./attendance-buttons";
import { FilterChips } from "./filter-chips";
import { studentsFor } from "./list-students";
import { formSearch, ziyadahHint } from "./record-links";
import type { DashboardViewProps } from "./types";

/** One row of columns when the card is wide enough, two lines when it is not. */
const COLUMNS =
	"grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 @[42rem]/list:grid-cols-[minmax(0,1fr)_6.5rem_10.125rem_10.5rem] pointer-coarse:@[42rem]/list:grid-cols-[minmax(0,1fr)_6.5rem_12.125rem_10.5rem]";

const ACTION =
	"grid h-9 flex-auto place-items-center rounded-lg px-2.5 text-[0.8125rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-80 pointer-coarse:h-11";

const ICON_BUTTON =
	"grid size-10 shrink-0 place-items-center rounded-lg text-dash-muted transition-colors hover:bg-dash-segment hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary pointer-coarse:size-11";

const EMPTY = {
	menunggu: "Tidak ada yang menunggu setor hari ini.",
	sudah: "Belum ada setoran hari ini. Pilih Menunggu untuk mulai mencatat.",
	absen: "Tidak ada siswa Izin, Sakit, atau Alpha hari ini.",
	semua: "Belum ada siswa.",
} as const;

export function DesktopList(props: DashboardViewProps) {
	const { groups, counts, filter, hasMarks, isSavingAll } = props;
	const [query, setQuery] = useState<string | null>(null);
	const search = query?.trim().toLowerCase() ?? "";
	// A search looks at everyone, so a name is found whatever the filter.
	const list = search
		? studentsFor("semua", groups).filter((s) =>
				s.nama.toLowerCase().includes(search),
			)
		: studentsFor(filter, groups);
	const nextId = groups.menunggu[0]?.id;

	return (
		<section
			aria-label="Daftar siswa"
			className="@container/list min-w-0 rounded-lg bg-card px-5 pb-2"
		>
			<div className="-mx-2 flex min-h-[4.5rem] items-center justify-between gap-2 py-3">
				{query === null ? (
					<FilterChips value={filter} counts={counts} onChange={props.onFilter} />
				) : (
					<input
						// biome-ignore lint/a11y/noAutofocus: opened by the user's own click
						autoFocus
						type="search"
						aria-label="Cari siswa"
						placeholder="Cari nama siswa"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Escape") setQuery(null);
						}}
						className="h-10 min-w-0 flex-1 rounded-lg bg-dash-segment px-4 text-sm outline-none placeholder:text-dash-muted focus-visible:outline-2 focus-visible:outline-primary pointer-coarse:h-11"
					/>
				)}
				<div className="flex shrink-0">
					<button
						type="button"
						aria-label={query === null ? "Cari siswa" : "Tutup pencarian"}
						onClick={() => setQuery(query === null ? "" : null)}
						className={ICON_BUTTON}
					>
						<HugeiconsIcon
							icon={query === null ? Search01Icon : Cancel01Icon}
							className="size-5"
						/>
					</button>
					<DropdownMenu>
						<DropdownMenuTrigger
							aria-label="Pilihan presensi"
							className={ICON_BUTTON}
						>
							<HugeiconsIcon
								icon={MoreHorizontalCircle01Icon}
								className="size-5"
							/>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem
								disabled={!hasMarks || isSavingAll}
								onClick={props.onReset}
							>
								Atur ulang presensi
							</DropdownMenuItem>
							<DropdownMenuItem render={<Link to="/presensi" />}>
								Buka halaman Presensi
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			<div
				aria-hidden
				className={cn(
					COLUMNS,
					"hidden pb-2.5 text-[0.8125rem] text-dash-muted @[42rem]/list:grid",
				)}
			>
				<span>Siswa dan hafalan terakhir</span>
				<span className="text-right">Terakhir setor</span>
				<span>Hadir, Izin, Sakit, Alpha</span>
				<span>Catat setoran</span>
			</div>

			{list.length === 0 ? (
				<p className="border-t border-dash-line py-12 text-center text-sm text-dash-muted">
					{search ? `Tidak ada siswa bernama "${query}".` : EMPTY[filter]}
				</p>
			) : (
				<ul className="divide-y divide-dash-line border-t border-dash-line">
					{list.map((student) => (
						<StudentRow
							key={student.id}
							{...props}
							student={student}
							isNext={student.id === nextId}
							isWaiting={groups.menunggu.includes(student)}
						/>
					))}
				</ul>
			)}
		</section>
	);
}

type RowProps = DashboardViewProps & {
	student: DashboardStudent;
	isNext: boolean;
	isWaiting: boolean;
};

function StudentRow({
	student,
	today,
	isNext,
	isWaiting,
	isSavingAll,
	statusOf,
	onMark,
}: RowProps) {
	const { id, nama, last } = student;
	return (
		<li className={cn(COLUMNS, "min-h-[3.1875rem] py-1.5")}>
			<div className="min-w-0">
				<Link
					to="/murajaah"
					search={{ siswa: id }}
					hash={MAP_HASH}
					title="Lihat peta hafalan"
					className="block w-fit max-w-full truncate rounded-sm text-[0.9375rem] leading-5 font-medium underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				>
					{nama}
					<span className="sr-only">, lihat peta hafalan</span>
				</Link>
				<p className="truncate text-[0.8125rem] leading-[1.125rem] text-dash-muted">
					{last ? (
						<>
							{positionLabel(last)} ·{" "}
							<span
								className={cn(
									isWeakGrade(last.status) && "text-dash-sakit-ink",
								)}
							>
								{last.status}
							</span>
						</>
					) : (
						"Belum ada setoran"
					)}
				</p>
			</div>
			<p
				className={cn(
					"text-right text-[0.8125rem] text-dash-muted",
					last &&
						isLongWait(last.tanggal, today) &&
						"font-semibold text-dash-sakit-ink",
				)}
			>
				{last ? daysAgoLabel(last.tanggal, today) : "Belum pernah"}
			</p>
			<AttendanceButtons
				name={nama}
				status={statusOf(id)}
				size="compact"
				disabled={isSavingAll}
				onChange={(status) => onMark(id, status)}
			/>
			<div className="flex gap-2">
				<Link
					to="/ziyadah"
					search={formSearch(student)}
					title={ziyadahHint(student)}
					aria-label={`Ziyadah ${nama}`}
					className={cn(
						ACTION,
						isNext
							? "bg-primary text-primary-foreground hover:bg-primary/90"
							: isWaiting
								? "bg-dash-tint text-dash-tint-ink hover:brightness-95 dark:hover:brightness-125"
								: "border border-dash-control hover:bg-dash-segment/60",
					)}
				>
					Ziyadah
				</Link>
				<Link
					to="/murajaah"
					search={formSearch(student)}
					aria-label={`Murajaah ${nama}`}
					className={cn(
						ACTION,
						"border border-dash-control hover:bg-dash-segment/60",
					)}
				>
					Murajaah
				</Link>
			</div>
		</li>
	);
}

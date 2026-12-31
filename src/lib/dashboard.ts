import { PRESENSI_STATUSES } from "./attendance";
import { chronologically, latestRecord } from "./grades";
import {
	calcProgress,
	countRecitedAyat,
	getSurahName,
	type NextPosition,
	nextAfter,
	type ProgressResult,
	type SetoranData,
	type SiswaData,
} from "./progress";
import { localDateString } from "./utils";

const DAYS_IN_WEEK = 7;
/** From this many days without setoran, the wait is highlighted. */
export const LONG_WAIT_DAYS = 7;

export interface SetoranRow extends SetoranData {
	id: string;
	siswaId: string;
	tanggal: string;
	status: string;
	createdAt: string;
}

export interface DayCount {
	date: string;
	ziyadah: number;
	murajaah: number;
}

export interface DashboardStudent {
	id: string;
	nama: string;
	last: SetoranRow | null;
	nextZiyadah: NextPosition | null;
	progress: ProgressResult;
	recitedAyat: number;
}

export interface DashboardData {
	students: DashboardStudent[];
	todayRecords: SetoranRow[];
	week: DayCount[];
	month: DayCount[];
	hasSetoran: boolean;
}

export type StudentFilter = "menunggu" | "sudah" | "absen";

export function isCalendarDate(value: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function daysBetween(from: string, to: string): number {
	const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
	return Math.round(ms / (24 * 60 * 60 * 1000));
}

function lastDays(today: string, length: number): string[] {
	const [year, month, day] = today.split("-").map(Number);
	return Array.from({ length }, (_, i) =>
		localDateString(new Date(year, month - 1, day - length + 1 + i)),
	);
}

function daysOfMonth(today: string): string[] {
	const [year, month] = today.split("-").map(Number);
	const length = new Date(year, month, 0).getDate();
	return Array.from({ length }, (_, i) =>
		localDateString(new Date(year, month - 1, i + 1)),
	);
}

function countByDay(
	records: readonly SetoranRow[],
	dates: readonly string[],
): DayCount[] {
	const counts = new Map(
		dates.map((date) => [date, { date, ziyadah: 0, murajaah: 0 }]),
	);
	for (const { tanggal, type } of records) {
		const day = counts.get(tanggal);
		if (day) day[type === "Ziyadah" ? "ziyadah" : "murajaah"]++;
	}
	return [...counts.values()];
}

/** Written out because Map.groupBy is missing in Node 20, which production may run. */
function groupByStudent(
	records: readonly SetoranRow[],
): Map<string, SetoranRow[]> {
	const groups = new Map<string, SetoranRow[]>();
	for (const record of records) {
		const own = groups.get(record.siswaId);
		if (own) own.push(record);
		else groups.set(record.siswaId, [record]);
	}
	return groups;
}

/** Everything Beranda shows, small enough to send to a phone at once. */
export function buildDashboard(
	students: readonly (SiswaData & { id: string })[],
	records: readonly SetoranRow[],
	today: string,
): DashboardData {
	const byStudent = groupByStudent(records);
	return {
		students: students.map((student) => {
			const own = byStudent.get(student.id) ?? [];
			const lastZiyadah = latestRecord(own.filter((r) => r.type === "Ziyadah"));
			return {
				id: student.id,
				nama: student.nama,
				last: latestRecord(own) ?? null,
				nextZiyadah: lastZiyadah ? nextAfter(lastZiyadah) : null,
				progress: calcProgress(student, own),
				recitedAyat: countRecitedAyat(own),
			};
		}),
		todayRecords: records
			.filter((r) => r.tanggal === today)
			.sort(chronologically)
			.reverse(),
		week: countByDay(records, lastDays(today, DAYS_IN_WEEK)),
		month: countByDay(records, daysOfMonth(today)),
		hasSetoran: records.length > 0,
	};
}

/** Splits students by what is left to do today; whoever waited longest comes first. */
export function groupStudents<
	T extends { id: string; last: { tanggal: string } | null },
>(
	students: readonly T[],
	marks: readonly { siswaId: string; status: string }[],
	todayRecords: readonly { siswaId: string }[],
): Record<StudentFilter, T[]> {
	const doneIds = [...new Set(todayRecords.map((r) => r.siswaId))];
	const absentIds = new Set(
		marks.filter((m) => m.status !== "Hadir").map((m) => m.siswaId),
	);
	const open = students.filter((s) => !doneIds.includes(s.id));
	return {
		menunggu: open
			.filter((s) => !absentIds.has(s.id))
			.sort((a, b) =>
				(a.last?.tanggal ?? "").localeCompare(b.last?.tanggal ?? ""),
			),
		sudah: students
			.filter((s) => doneIds.includes(s.id))
			.sort((a, b) => doneIds.indexOf(a.id) - doneIds.indexOf(b.id)),
		absen: open.filter((s) => absentIds.has(s.id)),
	};
}

export function isLongWait(date: string, today: string): boolean {
	return daysBetween(date, today) >= LONG_WAIT_DAYS;
}

export function daysAgoLabel(date: string, today: string): string {
	const days = daysBetween(date, today);
	if (days <= 0) return "Hari ini";
	return days === 1 ? "Kemarin" : `${days} hari lalu`;
}

/** "Al-Baqarah 1–5", or both surah names when the record crosses them. */
export function recordLabel(record: SetoranData): string {
	const { surah, surahAkhir, lintas, ayatAwal, ayatAkhir } = record;
	const start = `${getSurahName(surah)} ${ayatAwal}`;
	if (lintas && surahAkhir) {
		return `${start} – ${getSurahName(surahAkhir)} ${ayatAkhir}`;
	}
	return ayatAkhir > ayatAwal ? `${start}–${ayatAkhir}` : start;
}

/** Where the record ended, e.g. "At-Taubah 17". */
export function positionLabel(record: SetoranData): string {
	const surah =
		record.lintas && record.surahAkhir ? record.surahAkhir : record.surah;
	return `${getSurahName(surah)} ${record.ayatAkhir}`;
}

export function attendanceSummary(
	marks: readonly { status: string }[],
): string {
	const parts = PRESENSI_STATUSES.flatMap((status) => {
		const count = marks.filter((m) => m.status === status).length;
		return count > 0 ? [`${count} ${status.toLowerCase()}`] : [];
	});
	return parts.join(", ") || "Belum ada presensi";
}

/** Top of a chart axis that splits into four whole steps. */
export function axisMax(highest: number): number {
	const steps = [1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100];
	const step =
		steps.find((s) => s * 4 >= highest) ?? Math.ceil(highest / 400) * 100;
	return step * 4;
}

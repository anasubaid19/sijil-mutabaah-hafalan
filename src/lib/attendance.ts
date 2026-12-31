export const PRESENSI_STATUSES = ["Hadir", "Izin", "Sakit", "Alpha"] as const;
export type PresensiStatus = (typeof PRESENSI_STATUSES)[number];

interface AttendanceRow {
	siswaId: string;
	tanggal: string;
	createdAt?: string | Date;
}

const timeOf = (row: AttendanceRow): number =>
	row.createdAt ? new Date(row.createdAt).getTime() : 0;

/** Students with no mark yet. Izin, Sakit and Alpha count as marked. */
export function withoutAttendance<T extends { id: string }>(
	students: readonly T[],
	marked: readonly { siswaId: string }[],
): T[] {
	const markedIds = new Set(marked.map((row) => row.siswaId));
	return students.filter((student) => !markedIds.has(student.id));
}

/** Older data can hold two rows for one student on one day; keep the newest. */
export function latestPerStudentDay<T extends AttendanceRow>(
	rows: readonly T[],
): T[] {
	const newest = new Map<string, T>();
	for (const row of rows) {
		const key = `${row.siswaId}|${row.tanggal}`;
		const known = newest.get(key);
		if (!known || timeOf(row) > timeOf(known)) newest.set(key, row);
	}
	return [...newest.values()];
}

export function bulkPresentMessage(marked: number, untouched: number): string {
	if (marked === 0) return "Semua siswa sudah memiliki presensi hari ini.";
	const kept =
		untouched > 0
			? ` ${untouched} siswa yang sudah Izin, Sakit, atau Alpha tidak diubah.`
			: "";
	return `${marked} siswa ditandai Hadir.${kept}`;
}

import { expect, test } from "bun:test";
import {
	bulkPresentMessage,
	latestPerStudentDay,
	withoutAttendance,
} from "./attendance";

const row = (id: string, siswaId: string, status: string, createdAt: string) => ({
	id,
	siswaId,
	tanggal: "2026-12-31",
	status,
	createdAt,
});

test("withoutAttendance leaves out students already marked Izin, Sakit or Alpha", () => {
	const students = [{ id: "a" }, { id: "b" }, { id: "c" }];
	const marked = [
		row("1", "a", "Izin", "2026-12-31T01:00:00Z"),
		row("2", "b", "Sakit", "2026-12-31T01:00:00Z"),
	];
	expect(withoutAttendance(students, marked)).toEqual([{ id: "c" }]);
});

test("latestPerStudentDay keeps only the newest of duplicate rows", () => {
	const rows = [
		row("new", "a", "Sakit", "2026-12-31T02:00:00Z"),
		row("old", "a", "Hadir", "2026-12-31T01:00:00Z"),
		row("other", "b", "Hadir", "2026-12-31T01:00:00Z"),
	];
	expect(latestPerStudentDay(rows).map((r) => r.id)).toEqual(["new", "other"]);
});

test("latestPerStudentDay keeps the same student on different days", () => {
	const first = row("1", "a", "Hadir", "2026-12-30T01:00:00Z");
	const rows = [{ ...first, tanggal: "2026-12-30" }, row("2", "a", "Izin", "2026-12-31T01:00:00Z")];
	expect(latestPerStudentDay(rows)).toHaveLength(2);
});

test("bulkPresentMessage says which marks were left alone", () => {
	expect(bulkPresentMessage(5, 2)).toBe(
		"5 siswa ditandai Hadir. 2 siswa yang sudah Izin, Sakit, atau Alpha tidak diubah.",
	);
	expect(bulkPresentMessage(5, 0)).toBe("5 siswa ditandai Hadir.");
	expect(bulkPresentMessage(0, 2)).toBe("Semua siswa sudah memiliki presensi hari ini.");
});

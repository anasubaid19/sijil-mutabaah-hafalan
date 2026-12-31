import { expect, test } from "bun:test";
import {
	countGrades,
	GRADE_COLORS,
	GRADE_FILLS,
	GRADES,
	isWeakGrade,
	latestRecord,
} from "./grades";

test("isWeakGrade covers the lowest grade of both vocabularies", () => {
	expect(isWeakGrade("Jayyid")).toBe(true);
	expect(isWeakGrade("Tidak Lancar")).toBe(true);
	expect(isWeakGrade("Jayyid Jiddan")).toBe(false);
	expect(isWeakGrade("Mutqin")).toBe(false);
});

test("every grade offered in the form has a colour", () => {
	for (const grade of GRADES) expect(GRADE_COLORS[grade]).toBeTruthy();
});

test("latestRecord uses the time of entry for records on the same day", () => {
	const morning = { tanggal: "2026-12-31", createdAt: "2026-12-31T01:00:00Z", status: "Jayyid" };
	const evening = { tanggal: "2026-12-31", createdAt: "2026-12-31T09:00:00Z", status: "Mumtaz" };
	const older = { tanggal: "2026-12-01", createdAt: "2026-12-31T10:00:00Z", status: "Jayyid" };
	expect(latestRecord([evening, morning, older])).toEqual(evening);
	expect(latestRecord([])).toBeUndefined();
});

test("chart colours match the grade badges and differ between grades", () => {
	expect(Object.keys(GRADE_FILLS)).toEqual(Object.keys(GRADE_COLORS));
	for (const [grade, fill] of Object.entries(GRADE_FILLS)) {
		const token = fill.replace(/^var\(--(.+)\)$/, "$1");
		expect(GRADE_COLORS[grade]).toContain(`text-${token}`);
	}
	expect(new Set(GRADES.map((grade) => GRADE_FILLS[grade])).size).toBe(4);
});

test("countGrades lists grades from weakest to strongest", () => {
	const records = ["Mutqin", "Jayyid", "Mumtaz", "Jayyid", "Lainnya"].map(
		(status) => ({ status }),
	);
	expect(countGrades(records)).toEqual([
		{ name: "Jayyid", value: 2 },
		{ name: "Mumtaz", value: 1 },
		{ name: "Mutqin", value: 1 },
		{ name: "Lainnya", value: 1 },
	]);
});

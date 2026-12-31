import { expect, test } from "bun:test";
import {
	buildHafalanMap,
	type MapRecord,
	parseJuzList,
	summarizeMap,
} from "./hafalan-map";

const TODAY = "2026-12-31";

function record(overrides: Partial<MapRecord>): MapRecord {
	return {
		type: "Ziyadah",
		tanggal: "2026-12-01",
		surah: 78,
		ayatAwal: 1,
		ayatAkhir: 30,
		status: "Mumtaz",
		...overrides,
	};
}

function pageOf(records: MapRecord[], page: number, juzAwal: number[] = []) {
	return buildHafalanMap(records, juzAwal, TODAY)[page - 1];
}

test("a student without records has 604 empty pages", () => {
	const map = buildHafalanMap([], [], TODAY);
	expect(map).toHaveLength(604);
	expect(map.every((p) => p.status === "empty")).toBe(true);
});

test("a fully covered page is memorised, a half covered one is partial", () => {
	// Page 582 holds An-Naba' 1-30, page 583 the rest of it and An-Nazi'at 1-15.
	expect(pageOf([record({})], 582).status).toBe("done");
	expect(pageOf([record({ ayatAkhir: 10 })], 582).status).toBe("partial");
	expect(pageOf([record({ ayatAkhir: 40 })], 583).status).toBe("partial");
});

test("separate submissions add up to a full page", () => {
	const records = [
		record({ ayatAkhir: 15 }),
		record({ ayatAwal: 16, tanggal: "2026-12-02" }),
	];
	expect(pageOf(records, 582).status).toBe("done");
});

test("the latest grade of an ayah decides whether it needs review", () => {
	const weak = record({ status: "Jayyid", tanggal: "2026-12-05" });
	const strong = record({
		type: "Murajaah Fardi",
		status: "Mutqin",
		tanggal: "2026-12-06",
	});
	expect(pageOf([weak], 582).status).toBe("review");
	expect(pageOf([strong, weak], 582).status).toBe("done");
	expect(
		pageOf([strong, { ...weak, tanggal: "2026-12-07" }], 582).status,
	).toBe("review");
});

test("a strong review of half the page keeps the weak half flagged", () => {
	const records = [
		record({ status: "Jayyid" }),
		record({ ayatAkhir: 10, tanggal: "2026-12-06" }),
	];
	expect(pageOf(records, 582).status).toBe("review");
});

test("same-day records are ordered by creation time", () => {
	const early = record({ status: "Jayyid", createdAt: "2026-12-01T01:00:00Z" });
	const late = record({ status: "Mumtaz", createdAt: "2026-12-01T02:00:00Z" });
	expect(pageOf([late, early], 582).status).toBe("done");
});

test("today's submission wins over the other states", () => {
	const page = pageOf([record({ tanggal: TODAY, status: "Jayyid" })], 582);
	expect(page.status).toBe("today");
	expect(page.lastGrade).toBe("Jayyid");
});

test("a cross-surah submission covers the pages in between", () => {
	const records = [
		record({ surah: 78, surahAkhir: 80, lintas: true, ayatAkhir: 42 }),
	];
	const map = buildHafalanMap(records, [], TODAY);
	expect(map[581].status).toBe("done");
	expect(map[582].status).toBe("done");
	expect(map[583].status).toBe("done");
});

test("juz memorised before Sijil fill their column until graded", () => {
	expect(pageOf([], 582, [30]).status).toBe("done");
	expect(pageOf([], 581, [30]).status).toBe("empty");
	expect(pageOf([record({ status: "Jayyid" })], 582, [30]).status).toBe(
		"review",
	);
});

test("records with an unknown surah are ignored", () => {
	const map = buildHafalanMap([record({ surah: 0 })], [], TODAY);
	expect(map.every((p) => p.status === "empty")).toBe(true);
});

test("points to the ayat worth reviewing on a page", () => {
	const records = [
		record({}),
		record({ ayatAwal: 11, ayatAkhir: 20, status: "Jayyid", tanggal: "2026-12-05" }),
	];
	expect(pageOf(records, 582).focus).toEqual({
		surah: 78,
		name: "An-Naba'",
		start: 11,
		end: 20,
	});
});

test("summary counts every page once", () => {
	const summary = summarizeMap(buildHafalanMap([record({})], [29], TODAY));
	expect(summary.done).toBe(21);
	expect(Object.values(summary).reduce((a, b) => a + b, 0)).toBe(604);
});

test("juz lists are validated, sorted and deduplicated", () => {
	expect(parseJuzList([30, 1, 30])).toEqual([1, 30]);
	expect(parseJuzList([])).toEqual([]);
	for (const bad of [[0], [31], [1.5], ["1"], "1", null, { a: 1 }]) {
		expect(parseJuzList(bad)).toBeNull();
	}
});

import { describe, expect, test } from "bun:test";
import {
	attendanceSummary,
	axisMax,
	buildDashboard,
	daysAgoLabel,
	groupStudents,
	isCalendarDate,
	recordLabel,
	type SetoranRow,
} from "./dashboard";

const TODAY = "2026-12-31";
const student = (id: string) => ({
	id,
	nama: `Siswa ${id}`,
	hafalan: 0,
	target: 30,
	mulaiHafalan: "1",
	juzAwal: [],
	metodeProgress: "juz",
});
const record = (over: Partial<SetoranRow>): SetoranRow => ({
	id: "r",
	siswaId: "a",
	type: "Ziyadah",
	tanggal: TODAY,
	surah: 2,
	surahAkhir: null,
	lintas: false,
	ayatAwal: 1,
	ayatAkhir: 5,
	status: "Mumtaz",
	createdAt: "2026-12-31T01:00:00.000Z",
	...over,
});

describe("buildDashboard", () => {
	test("keeps the newest record per student and where ziyadah continues", () => {
		const { students } = buildDashboard(
			[student("a")],
			[
				record({ id: "old", tanggal: "2026-12-20", ayatAkhir: 9 }),
				record({ id: "new", type: "Sabqi", tanggal: "2026-12-30", ayatAkhir: 3 }),
			],
			TODAY,
		);
		expect(students[0]?.last?.id).toBe("new");
		expect(students[0]?.nextZiyadah).toEqual({ surah: 2, ayat: 10 });
		expect(students[0]?.recitedAyat).toBe(9);
	});

	test("a student without records has no last record", () => {
		const { students, hasSetoran } = buildDashboard([student("a")], [], TODAY);
		expect(students[0]).toMatchObject({ last: null, nextZiyadah: null });
		expect(hasSetoran).toBe(false);
	});

	test("today's records come newest first", () => {
		const { todayRecords } = buildDashboard(
			[student("a")],
			[
				record({ id: "1", createdAt: "2026-12-31T01:00:00.000Z" }),
				record({ id: "2", createdAt: "2026-12-31T02:00:00.000Z" }),
				record({ id: "x", tanggal: "2026-12-30" }),
			],
			TODAY,
		);
		expect(todayRecords.map((r) => r.id)).toEqual(["2", "1"]);
	});

	test("the week has the last seven days and the month every day of it", () => {
		const { week, month } = buildDashboard(
			[student("a")],
			[
				record({}),
				record({ type: "Sabqi" }),
				record({ tanggal: "2026-12-25" }),
				record({ tanggal: "2026-12-24" }),
				record({ tanggal: "2026-11-30" }),
			],
			TODAY,
		);
		expect(week).toHaveLength(7);
		expect(week[0]).toEqual({ date: "2026-12-25", ziyadah: 1, murajaah: 0 });
		expect(week[6]).toEqual({ date: TODAY, ziyadah: 1, murajaah: 1 });
		expect(month).toHaveLength(31);
		expect(month.reduce((sum, d) => sum + d.ziyadah + d.murajaah, 0)).toBe(4);
	});
});

describe("groupStudents", () => {
	const on = (id: string, tanggal: string | null) => ({
		id,
		last: tanggal ? record({ siswaId: id, tanggal }) : null,
	});
	const mark = (siswaId: string, status: string) => ({ siswaId, status });

	test("splits students and puts the longest wait first", () => {
		const groups = groupStudents(
			[on("kemarin", "2026-12-30"), on("lama", "2026-12-20"), on("baru", null), on("izin", "2026-12-01"), on("sudah", TODAY)],
			[mark("izin", "Izin"), mark("lama", "Hadir")],
			[record({ siswaId: "sudah" })],
		);
		expect(groups.menunggu.map((s) => s.id)).toEqual(["baru", "lama", "kemarin"]);
		expect(groups.sudah.map((s) => s.id)).toEqual(["sudah"]);
		expect(groups.absen.map((s) => s.id)).toEqual(["izin"]);
	});

	test("an absent student who still recited counts as done, once", () => {
		const groups = groupStudents([on("a", TODAY)], [mark("a", "Sakit")], [record({}), record({ id: "2" })]);
		expect(groups.sudah).toHaveLength(1);
		expect(groups.absen).toHaveLength(0);
	});
});

test("daysAgoLabel reads naturally", () => {
	expect(daysAgoLabel(TODAY, TODAY)).toBe("Hari ini");
	expect(daysAgoLabel("2026-12-30", TODAY)).toBe("Kemarin");
	expect(daysAgoLabel("2026-12-23", TODAY)).toBe("8 hari lalu");
});

test("recordLabel names both surahs when a record crosses them", () => {
	expect(recordLabel(record({}))).toBe("Al-Baqarah 1–5");
	expect(recordLabel(record({ ayatAwal: 5 }))).toBe("Al-Baqarah 5");
	expect(recordLabel(record({ surah: 1, surahAkhir: 2, lintas: true }))).toBe(
		"Al-Fatihah 1 – Al-Baqarah 5",
	);
});

test("attendanceSummary lists only statuses in use", () => {
	const marks = ["Hadir", "Hadir", "Izin"].map((status) => ({ status }));
	expect(attendanceSummary(marks)).toBe("2 hadir, 1 izin");
	expect(attendanceSummary([])).toBe("Belum ada presensi");
});

test("axisMax rounds up to a readable scale", () => {
	expect([0, 3, 5, 14, 61].map(axisMax)).toEqual([4, 4, 8, 16, 80]);
});

test("isCalendarDate accepts real dates only", () => {
	expect(isCalendarDate("2028-02-29")).toBe(true);
	for (const bad of ["", "2026-02-30", "2026-13-01", "31-12-2026", "2026-1-1"]) {
		expect(isCalendarDate(bad)).toBe(false);
	}
});

test("works on Node 20, which has no Map.groupBy", () => {
	const original = Map.groupBy;
	Reflect.deleteProperty(Map, "groupBy");
	try {
		expect(() => buildDashboard([], [], "2026-12-31")).not.toThrow();
	} finally {
		Map.groupBy = original;
	}
});

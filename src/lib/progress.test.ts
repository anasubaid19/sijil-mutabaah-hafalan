import { describe, expect, test } from "bun:test";
import {
	calcProgress,
	formatAmount,
	lastOfType,
	nextAfter,
	nextPositionFromList,
} from "./progress";

test("nextAfter: plain surah, same-surah continuation and boundary rollover", () => {
	expect(nextAfter({ type: "Ziyadah", surah: 1, ayatAwal: 1, ayatAkhir: 6 })).toEqual({
		surah: 1,
		ayat: 7,
	});
	expect(nextAfter({ type: "Ziyadah", surah: 1, ayatAwal: 1, ayatAkhir: 7 })).toEqual({
		surah: 2,
		ayat: 1,
	});
});

test("nextAfter: lintas uses surahAkhir", () => {
	expect(
		nextAfter({
			type: "Ziyadah",
			surah: 1,
			surahAkhir: 1,
			lintas: true,
			ayatAwal: 1,
			ayatAkhir: 6,
		}),
	).toEqual({ surah: 1, ayat: 7 });
});

test("nextAfter: last surah of mushaf has no next", () => {
	expect(
		nextAfter({ type: "Ziyadah", surah: 114, ayatAwal: 6, ayatAkhir: 6 }),
	).toBeNull();
});

test("nextPositionFromList: picks newest of matching type only", () => {
	const list = [
		{ type: "Ziyadah", surah: 1, ayatAwal: 1, ayatAkhir: 7 },
		{ type: "Murajaah Fardi", surah: 2, ayatAwal: 1, ayatAkhir: 5 },
		{ type: "Ziyadah", surah: 2, ayatAwal: 1, ayatAkhir: 10 },
	];
	expect(nextPositionFromList(list, "Ziyadah")).toEqual({ surah: 2, ayat: 11 });
	expect(nextPositionFromList(list, "Murajaah"))
		.toEqual({ surah: 2, ayat: 6 });
});
describe("lastOfType", () => {
	test("treats Sabqi and Muraja'ah as murajaah", () => {
		for (const type of ["Sabqi", "Muraja'ah", "Murajaah Fardi"]) {
			const record = { type, surah: 67, ayatAwal: 1, ayatAkhir: 10 };
			expect(lastOfType([record], "Murajaah")).toEqual(record);
			expect(lastOfType([record], "Ziyadah")).toBeNull();
		}
	});
});

describe("calcProgress per juz", () => {
	const student = { nama: "A", hafalan: 0, target: 30, mulaiHafalan: "1" };
	const ziyadah = (
		surah: number,
		ayatAwal: number,
		ayatAkhir: number,
		surahAkhir?: number,
	) => ({
		type: "Ziyadah",
		surah,
		ayatAwal,
		ayatAkhir,
		surahAkhir,
		lintas: surahAkhir !== undefined,
	});
	// Juz 1 is Al-Fatihah 1 to Al-Baqarah 141, pages 1-21.
	const wholeJuz1 = ziyadah(1, 1, 141, 2);

	test("one page is not a whole juz", () => {
		const p = calcProgress({ ...student, target: 1 }, [ziyadah(1, 1, 7)]);
		expect(p.pct).toBe(5);
		expect(p.current).toBe(0);
	});

	test("a finished juz counts as one", () => {
		const p = calcProgress(student, [wholeJuz1]);
		expect(p.current).toBe(1);
		expect(p.pct).toBe(3);
	});

	test("half pages recited on different days add up", () => {
		const records = [ziyadah(2, 1, 3), ziyadah(2, 4, 5), ziyadah(1, 1, 7)];
		expect(calcProgress({ ...student, target: 1 }, records).pct).toBe(10);
	});

	test("a juz known before Sijil is not counted twice", () => {
		const p = calcProgress({ ...student, juzAwal: [1] }, [wholeJuz1]);
		expect(p.current).toBe(1);
	});

	test("the older starting number and the juz list are not added together", () => {
		const p = calcProgress({ ...student, hafalan: 2, juzAwal: [1, 2] }, []);
		expect(p.current).toBe(2);
	});

	test("juz outside the target range do not count towards it", () => {
		const p = calcProgress(
			{ ...student, mulaiHafalan: "30", target: 29, juzAwal: [1, 30] },
			[],
		);
		expect(p).toMatchObject({ current: 1, target: 2, pct: 50 });
	});

	test("almost finished never shows 100%", () => {
		const p = calcProgress(
			{ ...student, juzAwal: Array.from({ length: 29 }, (_, i) => i + 2) },
			[ziyadah(1, 1, 134, 2)],
		);
		expect(p.pct).toBe(99);
	});

	test("murajaah does not add progress", () => {
		const p = calcProgress(student, [{ ...wholeJuz1, type: "Sabqi" }]);
		expect(p.current).toBe(0);
	});
});

test("formatAmount writes decimals the Indonesian way", () => {
	expect(formatAmount(2.4)).toBe("2,4");
	expect(formatAmount(3)).toBe("3");
});

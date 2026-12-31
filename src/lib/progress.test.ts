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

describe("calcProgress per surah", () => {
	// Al-Mulk (67, 30 ayat) to Al-Qalam (68, 52 ayat).
	const student = {
		nama: "A",
		hafalan: 0,
		target: 68,
		mulaiHafalan: "Al-Mulk",
		metodeProgress: "surah",
	};
	const ziyadah = (surah: number, ayatAwal: number, ayatAkhir: number) => ({
		type: "Ziyadah",
		surah,
		ayatAwal,
		ayatAkhir,
	});

	test("part of a surah counts as that part, not the whole surah", () => {
		const p = calcProgress(student, [ziyadah(67, 1, 15)]);
		expect(p).toMatchObject({ current: 0.5, target: 2, pct: 25, unit: "Surah" });
	});

	test("a surah finished over several days counts once", () => {
		const records = [ziyadah(67, 1, 15), ziyadah(67, 10, 30), ziyadah(67, 1, 5)];
		expect(calcProgress(student, records)).toMatchObject({ current: 1, pct: 50 });
	});

	test("a record across two surahs only counts the ayat recited", () => {
		const across = {
			...ziyadah(67, 1, 26),
			lintas: true,
			surahAkhir: 68,
		};
		expect(calcProgress(student, [across])).toMatchObject({
			current: 1.5,
			pct: 75,
		});
	});

	test("surahs outside the target range do not count towards it", () => {
		expect(calcProgress(student, [ziyadah(1, 1, 7)])).toMatchObject({
			current: 0,
			pct: 0,
		});
	});

	test("a backwards target works the same", () => {
		const backwards = { ...student, mulaiHafalan: "Al-Qalam", target: 67 };
		expect(calcProgress(backwards, [ziyadah(67, 1, 30)])).toMatchObject({
			current: 1,
			target: 2,
			pct: 50,
		});
	});

	test("surahs inside a juz known before Sijil count as memorised", () => {
		// Al-Mulk and Al-Qalam both lie in juz 29.
		const p = calcProgress({ ...student, juzAwal: [29] }, [ziyadah(67, 1, 30)]);
		expect(p).toMatchObject({ current: 2, pct: 100 });
	});

	test("one missing ayah never shows 100%", () => {
		const p = calcProgress({ ...student, target: 67 }, [ziyadah(67, 1, 29)]);
		expect(p.pct).toBeLessThan(100);
		expect(p.current).toBeLessThan(1);
	});
});

test("formatAmount writes decimals the Indonesian way", () => {
	expect(formatAmount(2.4)).toBe("2,4");
	expect(formatAmount(3)).toBe("3");
});

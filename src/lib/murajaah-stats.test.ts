import { describe, expect, test } from "bun:test";
import { getSurahReviews, mostReviewed, type ReviewRecord } from "./murajaah-stats";

function record(overrides: Partial<ReviewRecord>): ReviewRecord {
	return {
		type: "Ziyadah",
		tanggal: "2026-01-01",
		surah: 67,
		ayatAwal: 1,
		ayatAkhir: 30,
		...overrides,
	};
}

describe("getSurahReviews", () => {
	test("returns nothing without records", () => {
		expect(getSurahReviews([])).toEqual([]);
	});

	test("counts every non-Ziyadah type as a review, including Sabqi", () => {
		const [surah] = getSurahReviews([
			record({}),
			record({ type: "Sabqi", tanggal: "2026-01-02" }),
			record({ type: "Muraja'ah", tanggal: "2026-01-05" }),
		]);

		expect(surah?.count).toBe(2);
		expect(surah?.lastDate).toBe("2026-01-05");
		expect(surah?.unreviewed).toEqual([]);
	});

	test("lists memorized ayat that were never reviewed", () => {
		const [surah] = getSurahReviews([
			record({ surah: 2, ayatAwal: 1, ayatAkhir: 100 }),
			record({ type: "Sabqi", surah: 2, ayatAwal: 21, ayatAkhir: 40 }),
		]);

		expect(surah?.unreviewed).toEqual([
			[1, 20],
			[41, 100],
		]);
	});

	test("orders never reviewed first, then the longest ago", () => {
		const result = getSurahReviews([
			record({ surah: 67 }),
			record({ surah: 68 }),
			record({ surah: 69 }),
			record({ type: "Sabqi", surah: 67, tanggal: "2026-02-01" }),
			record({ type: "Sabqi", surah: 68, tanggal: "2026-01-10" }),
		]);

		expect(result.map((r) => r.surah)).toEqual([69, 68, 67]);
	});

	test("spreads a cross-surah record over every surah it covers", () => {
		const result = getSurahReviews([
			record({
				type: "Sabqi",
				surah: 112,
				surahAkhir: 114,
				lintas: true,
				ayatAwal: 2,
				ayatAkhir: 3,
			}),
		]);

		expect(result.map((r) => [r.surah, r.memorized])).toEqual([
			[112, [[2, 4]]],
			[113, [[1, 5]]],
			[114, [[1, 3]]],
		]);
	});
});

describe("mostReviewed", () => {
	test("ignores surahs that were never reviewed and sorts by count", () => {
		const reviews = getSurahReviews([
			record({ surah: 67 }),
			record({ type: "Sabqi", surah: 68 }),
			record({ type: "Sabqi", surah: 69 }),
			record({ type: "Sabqi", surah: 69 }),
		]);

		expect(mostReviewed(reviews, 3).map((r) => r.surah)).toEqual([69, 68]);
	});
});

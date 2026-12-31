import { expect, test } from "bun:test";
import {
	ayahIndex,
	juzForPage,
	pageAyahRange,
	pageSegments,
	pagesOfJuz,
	TOTAL_AYAT,
	TOTAL_PAGES,
} from "./mushaf-pages";
import { getJuzForAyat, SURAH_DATA } from "./surah-data";

const ALL_PAGES = Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1);

test("pages cover all 6236 ayat without gaps or overlaps", () => {
	expect(TOTAL_AYAT).toBe(6236);
	expect(pageAyahRange(1)[0]).toBe(1);
	expect(pageAyahRange(TOTAL_PAGES)[1]).toBe(TOTAL_AYAT);
	for (const page of ALL_PAGES.slice(1)) {
		expect(pageAyahRange(page)[0]).toBe(pageAyahRange(page - 1)[1] + 1);
		expect(pageAyahRange(page)[1]).toBeGreaterThanOrEqual(pageAyahRange(page)[0]);
	}
});

test("page segments agree with the page range of every surah", () => {
	for (const surah of SURAH_DATA) {
		const pages = ALL_PAGES.filter((p) =>
			pageSegments(p).some((s) => s.surah === surah.number),
		);
		expect([pages[0], pages.at(-1)]).toEqual([surah.pageStart, surah.pageEnd]);
	}
});

test("each juz starts on its own first page", () => {
	for (let juz = 1; juz <= 30; juz++) {
		const [first] = pagesOfJuz(juz);
		const juzOnPage = pageSegments(first).map((s) =>
			getJuzForAyat(s.surah, s.end),
		);
		expect(juzOnPage).toContain(juz);
		expect(juzForPage(first)).toBe(juz);
	}
	expect(Array.from({ length: 30 }, (_, i) => pagesOfJuz(i + 1)).flat()).toEqual(
		ALL_PAGES,
	);
});

test("splits the last page into its three surahs", () => {
	expect(pageSegments(604).map((s) => [s.name, s.start, s.end])).toEqual([
		["Al-Ikhlas", 1, 4],
		["Al-Falaq", 1, 5],
		["An-Nas", 1, 6],
	]);
});

test("clamps ayat beyond the surah and rejects unknown surahs", () => {
	expect(ayahIndex(1, 99)).toBe(7);
	expect(ayahIndex(2, 1)).toBe(8);
	expect(ayahIndex(0, 1)).toBeNull();
	expect(ayahIndex(115, 1)).toBeNull();
});

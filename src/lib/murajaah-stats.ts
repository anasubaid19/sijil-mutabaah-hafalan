import { SURAH_DATA } from "./surah-data";

export interface ReviewRecord {
	type: string;
	tanggal: string;
	surah: number;
	surahAkhir?: number | null;
	lintas?: boolean;
	ayatAwal: number;
	ayatAkhir: number;
}

export type AyatRange = [start: number, end: number];

export interface SurahReview {
	surah: number;
	name: string;
	/** Number of review records touching this surah. */
	count: number;
	lastDate: string | null;
	/** Ayat recorded in any setoran, whether Ziyadah or review. */
	memorized: AyatRange[];
	/** Memorized ayat that no review has covered yet. */
	unreviewed: AyatRange[];
}

interface SurahSlice {
	surah: number;
	name: string;
	range: AyatRange;
}

function slicesOf(record: ReviewRecord): SurahSlice[] {
	const last =
		record.lintas && record.surahAkhir && record.surahAkhir > record.surah
			? record.surahAkhir
			: record.surah;

	return SURAH_DATA.filter(
		(s) => s.number >= record.surah && s.number <= last,
	).map((s) => {
		const start = s.number === record.surah ? record.ayatAwal : 1;
		const end = s.number === last ? record.ayatAkhir : s.ayatCount;
		return {
			surah: s.number,
			name: s.name,
			range: [Math.max(1, start), Math.min(end, s.ayatCount)],
		};
	});
}

function toRanges(ayat: number[]): AyatRange[] {
	const ranges: AyatRange[] = [];
	for (const n of [...ayat].sort((a, b) => a - b)) {
		const open = ranges.at(-1);
		if (open && n <= open[1] + 1) ranges[ranges.length - 1] = [open[0], n];
		else ranges.push([n, n]);
	}
	return ranges;
}

function ayatIn([start, end]: AyatRange): number[] {
	return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
}

/** Per-surah review history, the most neglected first. */
export function getSurahReviews(records: ReviewRecord[]): SurahReview[] {
	const slices = records.flatMap((record) =>
		slicesOf(record).map((slice) => ({ ...slice, record })),
	);
	const surahs = [...new Set(slices.map((s) => s.surah))];

	return surahs
		.map((surah) => {
			const own = slices.filter((s) => s.surah === surah);
			const reviews = own.filter((s) => s.record.type !== "Ziyadah");
			const memorized = new Set(own.flatMap((s) => ayatIn(s.range)));
			const reviewed = new Set(reviews.flatMap((s) => ayatIn(s.range)));
			const dates = reviews.map((s) => s.record.tanggal).sort();

			return {
				surah,
				name: own[0]?.name ?? "",
				count: reviews.length,
				lastDate: dates.at(-1) ?? null,
				memorized: toRanges([...memorized]),
				unreviewed: toRanges([...memorized].filter((n) => !reviewed.has(n))),
			};
		})
		.sort(
			(a, b) =>
				(a.lastDate ?? "").localeCompare(b.lastDate ?? "") ||
				a.count - b.count ||
				a.surah - b.surah,
		);
}

export function mostReviewed(
	reviews: SurahReview[],
	limit: number,
): SurahReview[] {
	return reviews
		.filter((r) => r.count > 0)
		.sort((a, b) => b.count - a.count || a.surah - b.surah)
		.slice(0, limit);
}

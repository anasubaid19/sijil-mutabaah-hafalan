import { chronologically, isWeakGrade } from "./grades";
import {
	type AyahSegment,
	ayahIndex,
	juzForPage,
	pageAyahRange,
	pageSegments,
	TOTAL_AYAT,
	TOTAL_JUZ,
	TOTAL_PAGES,
} from "./mushaf-pages";

export type PageStatus = "empty" | "partial" | "done" | "review" | "today";

export interface MapRecord {
	type: string;
	tanggal: string;
	surah: number;
	surahAkhir?: number | null;
	lintas?: boolean;
	ayatAwal: number;
	ayatAkhir: number;
	status: string;
	createdAt?: string;
}

export interface PageEntry {
	page: number;
	juz: number;
	status: PageStatus;
	segments: AyahSegment[];
	/** Date and grade of the newest record touching the page. */
	lastDate: string | null;
	lastGrade: string | null;
	/** Ayat to review on this page: the weak ones first, else the memorised ones. */
	focus: AyahSegment | null;
}

const isWeak = (record: MapRecord | undefined): boolean =>
	record !== undefined && isWeakGrade(record.status);

/** Newest record per ayah, indexed by running ayah number. */
function latestPerAyah(sorted: readonly MapRecord[]): (MapRecord | undefined)[] {
	const latest = new Array<MapRecord | undefined>(TOTAL_AYAT + 1).fill(undefined);
	for (const record of sorted) {
		const lastSurah =
			record.lintas && record.surahAkhir ? record.surahAkhir : record.surah;
		const from = ayahIndex(record.surah, record.ayatAwal);
		const to = ayahIndex(lastSurah, record.ayatAkhir);
		if (from !== null && to !== null && to >= from) {
			latest.fill(record, from, to + 1);
		}
	}
	return latest;
}

/** First unbroken run of matching ayat inside one surah of the page. */
function firstRun(
	segments: readonly AyahSegment[],
	matches: (index: number) => boolean,
): AyahSegment | null {
	for (const segment of segments) {
		const offset = (ayahIndex(segment.surah, 1) ?? 1) - 1;
		let start = segment.start;
		while (start <= segment.end && !matches(offset + start)) start++;
		if (start > segment.end) continue;
		let end = start;
		while (end < segment.end && matches(offset + end + 1)) end++;
		return { ...segment, start, end };
	}
	return null;
}

function statusOf(
	records: readonly (MapRecord | undefined)[],
	hadBefore: boolean,
	today: string,
): PageStatus {
	if (records.some((r) => r?.tanggal === today)) return "today";
	if (records.some(isWeak)) return "review";
	if (hadBefore || records.every((r) => r !== undefined)) return "done";
	return records.some((r) => r !== undefined) ? "partial" : "empty";
}

/** One entry per mushaf page, derived from submissions and juz known before Sijil. */
export function buildHafalanMap(
	records: readonly MapRecord[],
	juzAwal: readonly number[],
	today: string,
): PageEntry[] {
	const latest = latestPerAyah([...records].sort(chronologically));

	return Array.from({ length: TOTAL_PAGES }, (_, i) => {
		const page = i + 1;
		const juz = juzForPage(page);
		const hadBefore = juzAwal.includes(juz);
		const segments = pageSegments(page);
		const [first, last] = pageAyahRange(page);
		const onPage = latest.slice(first, last + 1);
		const newest = onPage
			.filter((r) => r !== undefined)
			.sort(chronologically)
			.at(-1);

		return {
			page,
			juz,
			status: statusOf(onPage, hadBefore, today),
			segments,
			lastDate: newest?.tanggal ?? null,
			lastGrade: newest?.status ?? null,
			focus:
				firstRun(segments, (n) => isWeak(latest[n])) ??
				firstRun(segments, (n) => hadBefore || latest[n] !== undefined),
		};
	});
}

export function summarizeMap(
	entries: readonly PageEntry[],
): Record<PageStatus, number> {
	const count = (status: PageStatus) =>
		entries.filter((e) => e.status === status).length;
	return {
		empty: count("empty"),
		partial: count("partial"),
		done: count("done"),
		review: count("review"),
		today: count("today"),
	};
}

/** Validates a juz list from a request body. Returns null when it is not valid. */
export function parseJuzList(value: unknown): number[] | null {
	if (!Array.isArray(value)) return null;
	const isJuz = (n: unknown): n is number =>
		typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= TOTAL_JUZ;
	if (!value.every(isJuz)) return null;
	return [...new Set(value)].sort((a, b) => a - b);
}

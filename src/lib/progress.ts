import {
	ayahIndex,
	juzForPage,
	pageAyahRange,
	pagesOfJuz,
	TOTAL_AYAT,
	TOTAL_JUZ,
	TOTAL_PAGES,
} from "./mushaf-pages";
import { SURAH_DATA } from "./surah-data";

export interface SiswaData {
	nama: string;
	hafalan: number;
	target: number;
	mulaiHafalan?: string | null;
	/** Juz memorised before the student joined Sijil. */
	juzAwal?: number[] | null;
	metodeProgress?: string;
}

export interface SetoranData {
	type: string;
	surah: number;
	surahAkhir?: number | null;
	lintas?: boolean;
	ayatAwal: number;
	ayatAkhir: number;
	juz?: string | null;
}

export interface ProgressResult {
	current: number;
	target: number;
	pct: number;
	unit: string;
	noTarget: boolean;
	targetName: string | null;
}

/** Which ayat have been recited, indexed by running ayah number (1-6236). */
function recitedAyat(ziyadah: readonly SetoranData[]): boolean[] {
	const recited = new Array<boolean>(TOTAL_AYAT + 1).fill(false);
	for (const r of ziyadah) {
		const lastSurah = r.lintas && r.surahAkhir ? r.surahAkhir : r.surah;
		const from = ayahIndex(r.surah, r.ayatAwal);
		const to = ayahIndex(lastSurah, r.ayatAkhir);
		if (from !== null && to !== null && to >= from) {
			recited.fill(true, from, to + 1);
		}
	}
	return recited;
}

/** Number of different ayat recited as ziyadah. */
export function countRecitedAyat(records: readonly SetoranData[]): number {
	const ziyadah = records.filter((r) => r.type === "Ziyadah");
	return recitedAyat(ziyadah).filter(Boolean).length;
}

/** Memorised part (0-1) of each juz, index 0 = juz 1. A page counts once every ayah on it is recited. */
function memorisedPerJuz(ziyadah: readonly SetoranData[]): number[] {
	const recited = recitedAyat(ziyadah);
	const donePages = new Array<number>(TOTAL_JUZ).fill(0);
	for (let page = 1; page <= TOTAL_PAGES; page++) {
		const [first, last] = pageAyahRange(page);
		if (!recited.slice(first, last + 1).includes(false)) {
			donePages[juzForPage(page) - 1]++;
		}
	}
	return donePages.map((done, i) => done / pagesOfJuz(i + 1).length);
}

/** Juz memorised inside the target range, counting partly finished juz by page. */
function memorisedJuz(
	siswa: SiswaData,
	ziyadah: readonly SetoranData[],
	isInRange: (juz: number) => boolean,
): number {
	const known = new Set((siswa.juzAwal ?? []).filter(isInRange));
	const recited = memorisedPerJuz(ziyadah).reduce(
		(sum, part, i) =>
			isInRange(i + 1) && !known.has(i + 1) ? sum + part : sum,
		0,
	);
	// `hafalan` is an older plain count of the same thing as `juzAwal`, so never add both.
	return Math.max(siswa.hafalan || 0, known.size) + recited;
}

/** Surahs memorised inside the target range, counting partly finished surahs by ayah. */
function memorisedSurahs(
	siswa: SiswaData,
	ziyadah: readonly SetoranData[],
	isInRange: (surah: number) => boolean,
): number {
	const recited = recitedAyat(ziyadah);
	for (const page of (siswa.juzAwal ?? []).flatMap(pagesOfJuz)) {
		const [first, last] = pageAyahRange(page);
		recited.fill(true, first, last + 1);
	}
	return SURAH_DATA.filter((s) => isInRange(s.number)).reduce((sum, s) => {
		const first = ayahIndex(s.number, 1) ?? 1;
		const done = recited.slice(first, first + s.ayatCount).filter(Boolean);
		return sum + done.length / s.ayatCount;
	}, 0);
}

/** One decimal, rounded down, so an unfinished target is never shown as finished. */
const floorToTenth = (n: number): number => Math.floor(n * 10 + 1e-6) / 10;

export function formatAmount(n: number): string {
	return n.toLocaleString("id-ID", { maximumFractionDigits: 1 });
}

export function calcProgress(
	siswa: SiswaData,
	setoranList: SetoranData[],
): ProgressResult {
	const m = siswa.metodeProgress || "juz";
	let cur = 0;
	let tgt = siswa.target || 0;
	let unit = "Juz";
	let targetName: string | null = null;

	const ziyadahRecords = setoranList.filter((r) => r.type === "Ziyadah");

	if (m === "juz") {
		const from = Number.parseInt(siswa.mulaiHafalan || "", 10);
		const to = siswa.target;
		const hasRange = !Number.isNaN(from) && Boolean(to);
		const isInRange = (juz: number) =>
			!hasRange || (juz >= Math.min(from, to) && juz <= Math.max(from, to));

		cur = memorisedJuz(siswa, ziyadahRecords, isInRange);
		if (hasRange) {
			tgt = Math.abs(from - to) + 1;
			targetName = `Juz ${to}`;
		}
	} else if (m === "surah") {
		const startName = (siswa.mulaiHafalan || "").toLowerCase();
		const from = SURAH_DATA.find((s) => s.name.toLowerCase() === startName);
		const to = SURAH_DATA.find((s) => s.number === siswa.target);
		const isInRange = (surah: number) =>
			!from ||
			!to ||
			(surah >= Math.min(from.number, to.number) &&
				surah <= Math.max(from.number, to.number));

		cur = memorisedSurahs(siswa, ziyadahRecords, isInRange);
		tgt = from && to ? Math.abs(from.number - to.number) + 1 : 0;
		unit = "Surah";
		targetName = to?.name ?? null;
	}

	if (!tgt || tgt === 0) {
		return {
			current: floorToTenth(cur),
			target: 0,
			pct: 0,
			unit,
			noTarget: true,
			targetName: null,
		};
	}

	const isFinished = cur >= tgt - 1e-6;
	const pct = isFinished ? 100 : Math.min(99, Math.round((cur / tgt) * 100));
	return { current: floorToTenth(cur), target: tgt, pct, unit, noTarget: false, targetName };
}

export function getSurahName(surahNumber: number): string {
	return (
		SURAH_DATA.find((s) => s.number === surahNumber)?.name || `#${surahNumber}`
	);
}

export interface NextPosition {
	surah: number;
	ayat: number;
}

export function nextAfter(setoran: SetoranData): NextPosition | null {
	const endSurah = setoran.lintas && setoran.surahAkhir
		? setoran.surahAkhir
		: setoran.surah;
	const endAyat = setoran.ayatAkhir || setoran.ayatAwal;
	const surah = SURAH_DATA.find((s) => s.number === endSurah);
	if (!surah) return null;
	if (endAyat < surah.ayatCount) return { surah: endSurah, ayat: endAyat + 1 };
	const next = SURAH_DATA.find((s) => s.number === endSurah + 1);
	if (!next) return null;
	return { surah: next.number, ayat: 1 };
}

// ponytail: API sorts setoran by tanggal ASC, so scanning from the end returns the newest match
export function lastOfType(
	setorans: SetoranData[],
	type: "Ziyadah" | "Murajaah",
): SetoranData | null {
	for (let i = setorans.length - 1; i >= 0; i--) {
		const r = setorans[i];
		// Every non-Ziyadah type is a review (Sabqi, Muraja'ah, Murajaah …).
		if ((r.type === "Ziyadah") === (type === "Ziyadah")) {
			return r;
		}
	}
	return null;
}

export function nextPositionFromList(
	setorans: SetoranData[],
	type: "Ziyadah" | "Murajaah",
): NextPosition | null {
	const last = lastOfType(setorans, type);
	return last ? nextAfter(last) : null;
}

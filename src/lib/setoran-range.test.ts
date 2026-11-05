import { describe, expect, test } from "bun:test";
import { validateSetoranRange } from "./surah-data";

describe("validateSetoranRange", () => {
	test("accepts a normal range within one surah", () => {
		expect(
			validateSetoranRange({ surah: 67, ayatAwal: 3, ayatAkhir: 10 }),
		).toBeNull();
	});

	test("accepts a single-ayah setoran", () => {
		expect(
			validateSetoranRange({ surah: 1, ayatAwal: 7, ayatAkhir: 7 }),
		).toBeNull();
	});

	test("rejects a reversed range within one surah", () => {
		expect(
			validateSetoranRange({ surah: 67, ayatAwal: 10, ayatAkhir: 3 }),
		).toBe("Ayat akhir (3) tidak boleh lebih kecil dari ayat awal (10).");
	});

	test("rejects an unknown surah number", () => {
		expect(
			validateSetoranRange({ surah: 0, ayatAwal: 1, ayatAkhir: 2 }),
		).toBe("Surah tidak valid.");
		expect(
			validateSetoranRange({ surah: 115, ayatAwal: 1, ayatAkhir: 2 }),
		).toBe("Surah tidak valid.");
	});

	test("rejects zero, negative or non-integer ayah numbers", () => {
		expect(
			validateSetoranRange({ surah: 2, ayatAwal: 0, ayatAkhir: 5 }),
		).toBe("Nomor ayat harus angka bulat mulai dari 1.");
		expect(
			validateSetoranRange({ surah: 2, ayatAwal: 1, ayatAkhir: -4 }),
		).toBe("Nomor ayat harus angka bulat mulai dari 1.");
		expect(
			validateSetoranRange({ surah: 2, ayatAwal: 1.5, ayatAkhir: 4 }),
		).toBe("Nomor ayat harus angka bulat mulai dari 1.");
	});

	test("rejects ayah numbers past the end of the surah", () => {
		expect(
			validateSetoranRange({ surah: 1, ayatAwal: 1, ayatAkhir: 8 }),
		).toBe("Ayat akhir melebihi jumlah ayat Al-Fatihah (7 ayat).");
		expect(
			validateSetoranRange({ surah: 1, ayatAwal: 9, ayatAkhir: 9 }),
		).toBe("Ayat awal melebihi jumlah ayat Al-Fatihah (7 ayat).");
	});

	test("accepts a lintas range into a later surah", () => {
		expect(
			validateSetoranRange({
				surah: 77,
				ayatAwal: 41,
				surahAkhir: 78,
				ayatAkhir: 10,
				lintas: true,
			}),
		).toBeNull();
	});

	test("checks the end ayah of a lintas range against the end surah", () => {
		expect(
			validateSetoranRange({
				surah: 113,
				ayatAwal: 1,
				surahAkhir: 114,
				ayatAkhir: 7,
				lintas: true,
			}),
		).toBe("Ayat akhir melebihi jumlah ayat An-Nas (6 ayat).");
	});

	test("rejects a lintas range whose end surah is not after the start", () => {
		expect(
			validateSetoranRange({
				surah: 78,
				ayatAwal: 1,
				surahAkhir: 78,
				ayatAkhir: 5,
				lintas: true,
			}),
		).toBe("Surah akhir harus setelah surah awal.");
		expect(
			validateSetoranRange({
				surah: 78,
				ayatAwal: 1,
				surahAkhir: 1,
				ayatAkhir: 5,
				lintas: true,
			}),
		).toBe("Surah akhir harus setelah surah awal.");
	});

	test("rejects a lintas range with an unknown end surah", () => {
		expect(
			validateSetoranRange({
				surah: 78,
				ayatAwal: 1,
				surahAkhir: 200,
				ayatAkhir: 5,
				lintas: true,
			}),
		).toBe("Surah akhir tidak valid.");
	});
});

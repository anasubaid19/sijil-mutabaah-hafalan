import type { DashboardStudent } from "@/lib/dashboard";
import { getSurahName } from "@/lib/progress";

/** Opens a form for one student and comes back to Beranda after saving. */
export const formSearch = (student: { id: string }) => ({
	siswa: student.id,
	kembali: "beranda" as const,
});

export const ziyadahHint = ({ nextZiyadah }: DashboardStudent): string =>
	nextZiyadah
		? `Lanjut dari ${getSurahName(nextZiyadah.surah)} ${nextZiyadah.ayat}`
		: "Setoran hafalan baru";

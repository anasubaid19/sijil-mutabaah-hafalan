import { toast } from "sonner";

const TOAST_ID = "setoran-tersimpan";

/** Search value that makes a form return to Beranda after saving. */
export type ReturnTarget = "beranda";

export interface SetoranFormSearch {
	siswa?: string;
	kembali?: ReturnTarget;
}

export function parseSetoranFormSearch(
	search: Record<string, unknown>,
): SetoranFormSearch {
	return {
		...(typeof search.siswa === "string" ? { siswa: search.siswa } : {}),
		...(search.kembali === "beranda" ? { kembali: "beranda" as const } : {}),
	};
}

let savedName: string | null = null;

/** Confirms the save at once; Beranda adds who is next when it has loaded. */
export function announceSaved(studentName: string): void {
	savedName = studentName;
	toast.success(`Setoran ${studentName} tersimpan`, { id: TOAST_ID });
}

export function announceNext(nextName: string | undefined): void {
	if (!savedName) return;
	toast.success(`Setoran ${savedName} tersimpan`, {
		id: TOAST_ID,
		description: nextName
			? `Berikutnya: ${nextName}`
			: "Tidak ada lagi yang menunggu setor hari ini.",
	});
	savedName = null;
}

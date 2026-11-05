import { validateSetoranRange } from "@/lib/surah-data";

export interface SetoranPayload {
	siswaId: string;
	type: string;
	tanggal: string;
	surah: number;
	ayatAwal: number;
	ayatAkhir: number;
	surahAkhir?: number;
	lintas?: boolean;
	status: string;
	catatan: string;
}

/** Validates and POSTs a setoran. Resolves to a user-facing error message, or null on success. */
export async function saveSetoran(payload: SetoranPayload): Promise<string | null> {
	const rangeError = validateSetoranRange(payload);
	if (rangeError) return rangeError;

	try {
		const res = await fetch("/api/setoran", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		});
		if (res.ok) return null;
		const data = await res.json().catch(() => null);
		return typeof data?.error === "string" ? data.error : "Gagal menyimpan setoran.";
	} catch {
		return "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
	}
}

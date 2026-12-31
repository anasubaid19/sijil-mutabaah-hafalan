import type { PresensiStatus } from "./attendance";
import { fetchJson } from "./fetch-json";

export interface Presensi {
	id: string;
	siswaId: string;
	tanggal: string;
	status: string;
}

const jsonRequest = (method: string, body: unknown): RequestInit => ({
	method,
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify(body),
});

export function loadAttendance(tanggal: string): Promise<Presensi[]> {
	return fetchJson(`/api/presensi?tanggal=${tanggal}`);
}

export function saveMark(
	siswaId: string,
	tanggal: string,
	status: string,
): Promise<Presensi> {
	return fetchJson(
		"/api/presensi",
		jsonRequest("POST", { siswaId, tanggal, status }),
	);
}

export async function removeMark(id: string): Promise<void> {
	await fetchJson(`/api/presensi?id=${id}`, { method: "DELETE" });
}

/** Tapping the active status clears it; any other status replaces it. */
export async function toggleMark(
	marks: readonly Presensi[],
	siswaId: string,
	tanggal: string,
	status: PresensiStatus,
): Promise<Presensi | null> {
	const current = marks.find((mark) => mark.siswaId === siswaId);
	if (current?.status === status) {
		await removeMark(current.id);
		return null;
	}
	return saveMark(siswaId, tanggal, status);
}

export function replaceMark(
	marks: readonly Presensi[],
	siswaId: string,
	mark: Presensi | null,
): Presensi[] {
	const others = marks.filter((m) => m.siswaId !== siswaId);
	return mark ? [...others, mark] : others;
}

async function countFailures(requests: Promise<unknown>[]): Promise<number> {
	const results = await Promise.allSettled(requests);
	return results.filter((r) => r.status === "rejected").length;
}

/** Marks students Hadir unless the server already has a mark. Returns how many failed. */
export function markPresentIfMissing(
	students: readonly { id: string }[],
	tanggal: string,
): Promise<number> {
	return countFailures(
		students.map(({ id }) =>
			fetchJson(
				"/api/presensi",
				jsonRequest("POST", {
					siswaId: id,
					tanggal,
					status: "Hadir",
					onlyIfMissing: true,
				}),
			),
		),
	);
}

export function removeMarks(marks: readonly Presensi[]): Promise<number> {
	return countFailures(marks.map((mark) => removeMark(mark.id)));
}

export function restoreMarks(marks: readonly Presensi[]): Promise<number> {
	return countFailures(
		marks.map((m) => saveMark(m.siswaId, m.tanggal, m.status)),
	);
}

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
	bulkPresentMessage,
	type PresensiStatus,
	withoutAttendance,
} from "@/lib/attendance";
import {
	loadAttendance,
	markPresentIfMissing,
	type Presensi,
	removeMarks,
	replaceMark,
	restoreMarks,
	toggleMark,
} from "@/lib/attendance-client";
import type { DashboardData } from "@/lib/dashboard";
import { fetchJson } from "@/lib/fetch-json";

type LoadedDashboard = DashboardData & { attendance: Presensi[] };

/** Loads Beranda and keeps today's attendance in step with the server. */
export function useDashboard(today: string) {
	const [data, setData] = useState<DashboardData | null>(null);
	const [marks, setMarks] = useState<Presensi[]>([]);
	const [loadError, setLoadError] = useState(false);
	const [isSavingAll, setIsSavingAll] = useState(false);
	const [announcement, setAnnouncement] = useState("");
	const savingIds = useRef(new Set<string>());

	useEffect(() => {
		let isCurrent = true;
		fetchJson<LoadedDashboard>(`/api/dashboard?today=${today}`)
			.then(({ attendance, ...rest }) => {
				if (!isCurrent) return;
				setData(rest);
				setMarks(attendance);
			})
			.catch(() => {
				if (isCurrent) setLoadError(true);
			});
		return () => {
			isCurrent = false;
		};
	}, [today]);

	const students = data?.students ?? [];

	/** Shows the tap immediately and puts the old mark back if saving fails. */
	async function changeMark(siswaId: string, status: PresensiStatus) {
		if (savingIds.current.has(siswaId)) return;
		savingIds.current.add(siswaId);
		const nama = students.find((s) => s.id === siswaId)?.nama ?? "siswa";
		const previous = marks.find((m) => m.siswaId === siswaId) ?? null;
		const expected =
			previous?.status === status
				? null
				: { id: "", siswaId, tanggal: today, status };
		setMarks((current) => replaceMark(current, siswaId, expected));
		try {
			const saved = await toggleMark(marks, siswaId, today, status);
			setMarks((current) => replaceMark(current, siswaId, saved));
			setAnnouncement(
				saved ? `${nama}: ${status}` : `Presensi ${nama} dihapus`,
			);
		} catch {
			setMarks((current) => replaceMark(current, siswaId, previous));
			toast.error(
				`Presensi ${nama} gagal disimpan. Periksa koneksi dan coba lagi.`,
			);
		} finally {
			savingIds.current.delete(siswaId);
		}
	}

	/** Runs a change on many marks, then shows what the server really holds. */
	const changeMany = useCallback(
		async (
			change: () => Promise<number>,
			verb: string,
			onDone?: (marks: Presensi[]) => void,
		) => {
			setIsSavingAll(true);
			try {
				const failed = await change();
				const latest = await loadAttendance(today);
				setMarks(latest);
				if (failed > 0) {
					toast.error(`Presensi ${failed} siswa gagal ${verb}. Coba lagi.`);
				} else {
					onDone?.(latest);
				}
			} catch {
				toast.error(
					`Presensi gagal ${verb}. Periksa koneksi dan coba lagi.`,
				);
			} finally {
				setIsSavingAll(false);
			}
		},
		[today],
	);

	function markRestPresent() {
		const unmarked = withoutAttendance(students, marks);
		return changeMany(
			() => markPresentIfMissing(unmarked, today),
			"disimpan",
			(latest) =>
				toast.success(
					bulkPresentMessage(
						unmarked.length,
						latest.filter((m) => m.status !== "Hadir").length,
					),
				),
		);
	}

	function resetMarks() {
		const removed = marks;
		return changeMany(
			() => removeMarks(removed),
			"dihapus",
			() =>
				toast.success("Presensi hari ini dihapus", {
					action: {
						label: "Batalkan",
						onClick: () =>
							void changeMany(() => restoreMarks(removed), "dikembalikan"),
					},
				}),
		);
	}

	return {
		data,
		marks,
		loadError,
		isSavingAll,
		announcement,
		changeMark,
		markRestPresent,
		resetMarks,
	};
}

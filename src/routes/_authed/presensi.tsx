import { CalendarCheck } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { localDateString } from "@/lib/utils";

interface Siswa {
	id: string;
	nama: string;
}

interface Presensi {
	id: string;
	siswaId: string;
	tanggal: string;
	status: string;
}

const PRESENSI_STATUSES = ["Hadir", "Izin", "Sakit", "Alpha"] as const;
type PresensiStatus = (typeof PRESENSI_STATUSES)[number];

const CHIP_COLORS: Record<PresensiStatus, string> = {
	Hadir:
		"bg-system-green/15 text-system-green ring-system-green/30",
	Izin: "bg-system-blue/15 text-system-blue ring-system-blue/30",
	Sakit: "bg-system-orange/15 text-system-orange ring-system-orange/30",
	Alpha: "bg-system-red/15 text-system-red ring-system-red/30",
};

const CHIP_ACTIVE: Record<PresensiStatus, string> = {
	Hadir: "ring-2 ring-system-green bg-system-green/25",
	Izin: "ring-2 ring-system-blue bg-system-blue/25",
	Sakit: "ring-2 ring-system-orange bg-system-orange/25",
	Alpha: "ring-2 ring-system-red bg-system-red/25",
};

export const Route = createFileRoute("/_authed/presensi")({
	component: PresensiPage,
});

function todayStr() {
	return localDateString();
}

function PresensiPage() {
	const [siswaList, setSiswaList] = useState<Siswa[]>([]);
	const [presensiList, setPresensiList] = useState<Presensi[]>([]);
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [resetOpen, setResetOpen] = useState(false);
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState<PresensiStatus | "all">(
		"all",
	);
	const [rowFeedback, setRowFeedback] = useState<
		Record<string, "saving" | "saved" | "error">
	>({});

	const today = todayStr();

	useEffect(() => {
		async function load() {
			try {
				const [sRes, pRes] = await Promise.all([
					fetch("/api/siswa"),
					fetch(`/api/presensi?tanggal=${today}`),
				]);
				if (sRes.ok) setSiswaList(await sRes.json());
				if (pRes.ok) setPresensiList(await pRes.json());
			} catch {}
			setLoading(false);
		}
		load();
	}, [today]);

	const presensiMap = new Map(presensiList.map((p) => [p.siswaId, p]));
	const hadirCount = presensiList.filter((p) => p.status === "Hadir").length;

	const handlePresensiChange = useCallback(
		async (siswaId: string, status: PresensiStatus) => {
			setRowFeedback((prev) => ({ ...prev, [siswaId]: "saving" }));
			try {
				const existing = presensiMap.get(siswaId);
				if (existing && existing.status === status) {
					const res = await fetch(`/api/presensi?id=${existing.id}`, {
						method: "DELETE",
					});
					if (!res.ok) throw new Error("delete failed");
					setPresensiList((prev) => prev.filter((p) => p.siswaId !== siswaId));
				} else if (existing) {
					const res = await fetch("/api/presensi", {
						method: "PUT",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ id: existing.id, status }),
					});
					if (!res.ok) throw new Error("update failed");
					setPresensiList((prev) =>
						prev.map((p) => (p.siswaId === siswaId ? { ...p, status } : p)),
					);
				} else {
					const res = await fetch("/api/presensi", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ siswaId, tanggal: today, status }),
					});
					if (!res.ok) throw new Error("create failed");
					const row = await res.json();
					setPresensiList((prev) => [...prev, row]);
				}
				setRowFeedback((prev) => ({ ...prev, [siswaId]: "saved" }));
				window.setTimeout(() => {
					setRowFeedback((prev) => {
						const next = { ...prev };
						delete next[siswaId];
						return next;
					});
				}, 1800);
			} catch {
				setRowFeedback((prev) => ({ ...prev, [siswaId]: "error" }));
				toast.error("Presensi gagal disimpan. Periksa koneksi dan coba lagi.");
			}
		},
		[today, presensiMap],
	);

	const markAllPresent = useCallback(async () => {
		setBusy(true);
		try {
			const promises = siswaList
				.filter(
					(s) =>
						!presensiMap.has(s.id) ||
						presensiMap.get(s.id)?.status !== "Hadir",
				)
				.map(async (s) => {
					const existing = presensiMap.get(s.id);
					if (existing) {
						return fetch("/api/presensi", {
							method: "PUT",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ id: existing.id, status: "Hadir" }),
						});
					}
					return fetch("/api/presensi", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							siswaId: s.id,
							tanggal: today,
							status: "Hadir",
						}),
					});
				});
			await Promise.all(promises);
			const pRes = await fetch(`/api/presensi?tanggal=${today}`);
			if (pRes.ok) setPresensiList(await pRes.json());
			toast.success("Semua siswa ditandai Hadir");
		} catch {
			toast.error("Gagal menyimpan presensi");
		} finally {
			setBusy(false);
		}
	}, [siswaList, presensiMap, today]);

	const resetPresensi = useCallback(async () => {
		const snapshot = [...presensiList];
		setBusy(true);
		try {
			const promises = snapshot.map((p) =>
				fetch(`/api/presensi?id=${p.id}`, { method: "DELETE" }),
			);
			await Promise.all(promises);
			setPresensiList([]);
			toast.success("Presensi hari ini dikosongkan", {
				action: {
					label: "Batalkan",
					onClick: async () => {
						try {
							await Promise.all(
								snapshot.map((p) =>
									fetch("/api/presensi", {
										method: "POST",
										headers: { "Content-Type": "application/json" },
										body: JSON.stringify({
											siswaId: p.siswaId,
											tanggal: p.tanggal,
											status: p.status,
										}),
									}),
								),
							);
							const pRes = await fetch(`/api/presensi?tanggal=${today}`);
							if (pRes.ok) setPresensiList(await pRes.json());
						} catch {}
					},
				},
			});
		} catch {
			toast.error("Gagal mengosongkan presensi");
		} finally {
			setBusy(false);
		}
	}, [presensiList, today]);

	const statusCounts = Object.fromEntries(
		PRESENSI_STATUSES.map((st) => [
			st,
			presensiList.filter((p) => p.status === st).length,
		]),
	) as Record<PresensiStatus, number>;

	const filtered = siswaList.filter(
		(s) =>
			s.nama.toLowerCase().includes(search.toLowerCase()) &&
			(statusFilter === "all" ||
				presensiMap.get(s.id)?.status === statusFilter),
	);

	if (loading) {
		return (
			<div className="flex items-center justify-center py-20">
				<div className="text-sm text-muted-foreground">Memuat...</div>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-6xl space-y-5 pb-20 md:pb-6">
			<PageHeader
				title="Presensi"
				subtitle={`${hadirCount}/${siswaList.length} Hadir — ${new Date(`${today}T00:00:00`).toLocaleDateString("id-ID", {
					weekday: "long",
					day: "numeric",
					month: "long",
					year: "numeric",
				})}`}
			/>

			{siswaList.length > 0 && (
				<>
					{/* Controls */}
					<div className="flex flex-wrap items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={markAllPresent}
							disabled={busy}
						>
							{busy ? "Menyimpan..." : "Semua Hadir"}
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setResetOpen(true)}
							disabled={busy}
						>
							Atur Ulang
						</Button>
						<div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
							<Input
								aria-label="Cari siswa"
								placeholder="Cari siswa…"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								className="w-full sm:w-44"
							/>
						</div>
					</div>

					{/* Status filter — doubles as the key for the H/I/S/A row buttons */}
					<div
						className="-mx-4 flex scroll-pl-4 snap-x items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
						role="group"
						aria-label="Filter status kehadiran"
					>
						<button
							type="button"
							aria-pressed={statusFilter === "all"}
							onClick={() => setStatusFilter("all")}
							className={`min-h-11 shrink-0 snap-start rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-0 sm:px-3 ${
								statusFilter === "all"
									? "bg-primary text-primary-foreground"
									: "bg-muted text-muted-foreground hover:bg-muted/80"
							}`}
						>
							Semua <span className="tabular-nums opacity-75">{siswaList.length}</span>
						</button>
						{PRESENSI_STATUSES.map((st) => (
							<button
								key={st}
								type="button"
								aria-pressed={statusFilter === st}
								aria-label={`Filter ${st}: ${statusCounts[st]} siswa`}
								onClick={() => setStatusFilter(st)}
								className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:min-h-0 sm:px-3 ${
									statusFilter === st
										? CHIP_ACTIVE[st]
										: `${CHIP_COLORS[st]} hover:opacity-80`
								}`}
							>
								<span aria-hidden className="font-bold">
									{st[0]}
								</span>
								{st}
								<span className="tabular-nums opacity-75">{statusCounts[st]}</span>
							</button>
						))}
					</div>
				</>
			)}

			{/* Student List */}
			{filtered.length > 0 ? (
				<div className="ios-list">
					{filtered.map((s) => {
						const current = presensiMap.get(s.id)?.status;
						return (
							<div
								key={s.id}
							className="grid items-center gap-2 border-b border-border px-4 py-2.5 transition-colors last:border-b-0 active:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_auto_5.5rem]"
						>
							<span className="min-w-0 truncate text-[1.0625rem] font-medium tracking-[-0.01em]">{s.nama}</span>
							<div className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-1 sm:justify-self-end">
									{PRESENSI_STATUSES.map((st) => (
										<button
											type="button"
											key={st}
											aria-pressed={current === st}
											aria-label={`Tandai ${s.nama}: ${st}`}
										onClick={() => handlePresensiChange(s.id, st)}
										disabled={rowFeedback[s.id] === "saving"}
										className={`min-h-11 rounded-lg px-2 py-1 text-xs font-semibold transition-[background-color,color,box-shadow] duration-fast sm:min-h-9 sm:min-w-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-60 ${
												current === st ? CHIP_ACTIVE[st] : CHIP_COLORS[st]
											}`}
										>
											{st[0]}
										</button>
								))}
							</div>
							<span
								role="status"
								className={`text-xs font-medium sm:text-right ${
									rowFeedback[s.id] === "error"
										? "text-destructive"
										: "text-system-green"
								} ${rowFeedback[s.id] ? "animate-in fade-in duration-fast" : ""}`}
							>
								{rowFeedback[s.id] === "saving"
									? "Menyimpan…"
									: rowFeedback[s.id] === "saved"
										? "✓ Tersimpan"
										: rowFeedback[s.id] === "error"
											? "Gagal"
											: ""}
							</span>
							</div>
						);
					})}
				</div>
			) : (
				<div className="flex flex-col items-center gap-3 py-12 text-center">
					<HugeiconsIcon
						icon={CalendarCheck}
						className="size-8 text-muted-foreground/40"
						strokeWidth={1.5}
						aria-hidden
					/>
					{siswaList.length === 0 ? (
						<>
							<div className="space-y-1">
								<p className="text-[0.9375rem] font-medium">Belum ada siswa</p>
								<p className="text-sm text-muted-foreground">
									Tambahkan siswa dulu, lalu presensi bisa diisi di sini.
								</p>
							</div>
							<Link to="/manajemen-data" hash="kelola-siswa" className={buttonVariants({ size: "sm" })}>
								Tambah siswa
							</Link>
						</>
					) : (
						<>
							<p className="text-sm text-muted-foreground">
								{search
									? `Tidak ada siswa bernama "${search}"`
									: `Tidak ada siswa berstatus ${statusFilter}`}
							</p>
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									setSearch("");
									setStatusFilter("all");
								}}
							>
								Tampilkan semua
							</Button>
						</>
					)}
				</div>
			)}

			{/* Reset confirmation */}
			<AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
				<AlertDialogContent size="sm">
					<AlertDialogHeader>
						<AlertDialogTitle>Kosongkan presensi hari ini?</AlertDialogTitle>
						<AlertDialogDescription>
							Status kehadiran semua siswa untuk tanggal ini akan dihapus.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel onClick={() => setResetOpen(false)}>
							Batal
						</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							onClick={() => {
								setResetOpen(false);
								resetPresensi();
							}}
						>
							Kosongkan
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

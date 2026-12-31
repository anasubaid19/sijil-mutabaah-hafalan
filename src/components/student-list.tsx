import { toast } from "sonner";
import { useEffect, useState } from "react";
import { ResetStudentIdDialog } from "@/components/reset-student-id-dialog";
import type { Siswa } from "@/components/student-dialog";
import { Button } from "@/components/ui/button";
import { fetchJson } from "@/lib/fetch-json";
import { calcProgress, formatAmount, type SetoranData } from "@/lib/progress";

type SetoranRow = SetoranData & { siswaId: string };

interface StudentListProps {
	siswaList: Siswa[];
	onEdit: (s: Siswa) => void;
	onDelete: (id: string) => void;
	onAdd?: () => void;
	onStudentIdReset: (id: string, studentId: string) => void;
}

function copyToClipboard(text: string) {
	navigator.clipboard.writeText(text);
	toast.success("Disalin ke clipboard!");
}

export function StudentList({
	siswaList,
	onEdit,
	onDelete,
	onAdd,
	onStudentIdReset,
}: StudentListProps) {
	const [setoranList, setSetoranList] = useState<SetoranRow[]>([]);
	const [resetting, setResetting] = useState<Siswa | null>(null);

	useEffect(() => {
		let active = true;
		fetchJson<SetoranRow[]>("/api/setoran")
			.then((d) => {
				if (active) setSetoranList(d);
			})
			.catch(() => {
				if (active) toast.error("Progres siswa gagal dimuat. Muat ulang halaman.");
			});
		return () => {
			active = false;
		};
	}, []);

	if (siswaList.length === 0) {
		return (
			<div className="flex flex-col items-center gap-2 py-8 text-center">
				<p className="text-sm font-medium text-foreground">Belum ada siswa</p>
				<p className="max-w-xs text-xs text-muted-foreground">
					Tambahkan siswa pertama untuk mulai mencatat target hafalan mereka.
				</p>
				{onAdd && (
					<Button className="pointer-coarse:min-h-11" onClick={onAdd}>
						Tambah Siswa
					</Button>
				)}
			</div>
		);
	}

	return (
		<div className="space-y-2">
			{siswaList.map((s) => {
				const prog = calcProgress(
					s,
					setoranList.filter((r) => r.siswaId === s.id),
				);
				const pct = prog.pct;
				return (
					<div
						key={s.id}
						className="space-y-2 rounded-xl bg-muted/50 px-4 py-3"
					>
						<div className="flex items-center justify-between gap-2">
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold">{s.nama}</p>
								<p className="text-xs text-muted-foreground">
									{formatAmount(prog.current)}/{prog.target} {prog.unit.toLowerCase()}
									{s.mulaiHafalan ? ` (dari ${s.mulaiHafalan})` : ""}
									{s.umur ? ` · ${s.umur} tahun` : ""}
								</p>
							</div>
							<div className="flex shrink-0 gap-1">
								<button
									type="button"
									onClick={() => onEdit(s)}
									className="pointer-coarse:min-h-11 rounded-lg px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
								>
									Edit
								</button>
								<button
									type="button"
									onClick={() => onDelete(s.id)}
									className="pointer-coarse:min-h-11 rounded-lg px-3 py-1 text-xs font-semibold text-system-red hover:bg-system-red/10"
								>
									Hapus
								</button>
							</div>
						</div>
						<div className="h-1.5 w-full overflow-hidden rounded-full bg-muted-foreground/15">
							<div
								className="h-full rounded-full bg-primary"
								style={{ width: `${pct}%` }}
							/>
						</div>
						{s.studentId && (
							<div className="flex items-center gap-3 rounded-lg bg-background px-3 py-2 text-xs">
								<span className="text-muted-foreground">ID:</span>
								<code className="font-mono font-semibold">{s.studentId}</code>
								<button
									type="button"
									onClick={() => s.studentId && copyToClipboard(s.studentId)}
									className="pointer-coarse:min-h-11 ml-auto text-primary hover:underline"
								>
									Salin
								</button>
								<button
									type="button"
									onClick={() => setResetting(s)}
									className="pointer-coarse:min-h-11 text-primary hover:underline"
								>
									Ganti ID
								</button>
							</div>
						)}
					</div>
				);
			})}
			<ResetStudentIdDialog
				student={resetting}
				onClose={() => setResetting(null)}
				onReset={onStudentIdReset}
			/>
		</div>
	);
}

import { useState } from "react";
import { toast } from "sonner";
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
import { fetchJson } from "@/lib/fetch-json";

interface ResetStudentIdDialogProps {
	student: { id: string; nama: string } | null;
	onClose: () => void;
	onReset: (id: string, studentId: string) => void;
}

export function ResetStudentIdDialog({
	student,
	onClose,
	onReset,
}: ResetStudentIdDialogProps) {
	const [isSaving, setIsSaving] = useState(false);

	async function handleReset() {
		if (!student) return;
		setIsSaving(true);
		try {
			const row = await fetchJson<{ studentId: string }>("/api/siswa", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id: student.id }),
			});
			onReset(student.id, row.studentId);
			toast.success(`ID baru ${student.nama}: ${row.studentId}`);
			onClose();
		} catch {
			toast.error("ID gagal diganti. Periksa koneksi dan coba lagi.");
		} finally {
			setIsSaving(false);
		}
	}

	return (
		<AlertDialog
			open={student !== null}
			onOpenChange={(open) => !open && onClose()}
		>
			<AlertDialogContent size="sm">
				<AlertDialogHeader>
					<AlertDialogTitle>Ganti ID {student?.nama}?</AlertDialogTitle>
					<AlertDialogDescription>
						ID lama langsung tidak berlaku. Orang tua perlu masuk lagi dengan ID
						baru dari Anda.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel onClick={onClose}>Batal</AlertDialogCancel>
					<AlertDialogAction onClick={handleReset} disabled={isSaving}>
						{isSaving ? "Mengganti…" : "Ganti ID"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}

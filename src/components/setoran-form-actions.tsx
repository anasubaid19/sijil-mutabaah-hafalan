import { Button } from "@/components/ui/button";

type Props = {
	loading: boolean;
	/** Full label for the primary submit, e.g. "Simpan Ziyadah". */
	submitLabel: string;
	/** Shorter label used below the sm breakpoint when the full one would not fit. */
	submitLabelShort?: string;
	onCancel: () => void;
};

/**
 * Save bar for the Ziyadah / Murajaah forms.
 *
 * Phone: one sticky row above the bottom nav (primary + "save and next"), so it
 * costs ~60px instead of three stacked buttons. "Batal" is desktop-only — on a
 * phone the bottom nav already leaves the form.
 */
export function SetoranFormActions({
	loading,
	submitLabel,
	submitLabelShort,
	onCancel,
}: Props) {
	return (
		<div className="sticky bottom-[calc(49px+env(safe-area-inset-bottom))] z-10 -mx-1 -mb-1 flex gap-2 border-t bg-card/95 px-1 pb-1 pt-2 backdrop-blur-sm sm:static sm:mx-0 sm:mb-0 sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-0 sm:backdrop-blur-none">
			<Button
				type="button"
				variant="ghost"
				onClick={onCancel}
				disabled={loading}
				className="hidden sm:inline-flex"
			>
				Batal
			</Button>
			<Button
				type="submit"
				name="submitAction"
				value="next-student"
				variant="outline"
				disabled={loading}
				className="min-w-0 flex-1 px-3 sm:flex-none sm:px-4"
			>
				<span className="sm:hidden">Simpan & Lanjut</span>
				<span className="hidden sm:inline">Simpan & Siswa Berikutnya</span>
			</Button>
			<Button
				type="submit"
				disabled={loading}
				className="min-w-0 flex-[1.25] px-3 sm:flex-none sm:px-4"
			>
				{loading ? (
					"Menyimpan..."
				) : submitLabelShort ? (
					<>
						<span className="sm:hidden">{submitLabelShort}</span>
						<span className="hidden sm:inline">{submitLabel}</span>
					</>
				) : (
					submitLabel
				)}
			</Button>
		</div>
	);
}

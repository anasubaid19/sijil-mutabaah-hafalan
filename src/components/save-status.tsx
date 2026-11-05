type Props = {
	dirty: boolean;
	id?: string;
};

/** Explains the state of a Save button next to it: why it's disabled, or that changes are pending. */
export function SaveStatus({ dirty, id }: Props) {
	if (dirty) {
		return (
			<span id={id} className="flex items-center gap-1.5 text-xs text-system-orange">
				<span className="size-1.5 rounded-full bg-system-orange" aria-hidden />
				Belum disimpan
			</span>
		);
	}
	return (
		<span id={id} className="text-xs text-muted-foreground">
			Tidak ada perubahan
		</span>
	);
}

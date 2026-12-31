import { TOTAL_JUZ } from "@/lib/mushaf-pages";

type Props = {
	value: number[];
	onChange: (juz: number[]) => void;
};

const JUZ = Array.from({ length: TOTAL_JUZ }, (_, i) => i + 1);

/** Marks the juz a student already knew before being recorded in Sijil. */
export function JuzPicker({ value, onChange }: Props) {
	function toggle(juz: number) {
		onChange(
			value.includes(juz) ? value.filter((j) => j !== juz) : [...value, juz],
		);
	}

	return (
		<fieldset className="space-y-2">
			<legend className="text-sm font-medium">
				Juz yang sudah dihafal sebelum memakai Sijil
			</legend>
			<p className="text-xs text-foreground/70">
				Opsional. Hanya untuk peta hafalan, tidak mengubah hitungan target.
			</p>
			<div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
				{JUZ.map((juz) => {
					const isSelected = value.includes(juz);
					return (
						<button
							key={juz}
							type="button"
							aria-pressed={isSelected}
							aria-label={`Juz ${juz}`}
							onClick={() => toggle(juz)}
							className={`min-h-11 rounded-lg text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
								isSelected
									? "bg-primary text-primary-foreground"
									: "bg-secondary text-foreground/70 hover:text-foreground"
							}`}
						>
							{juz}
						</button>
					);
				})}
			</div>
		</fieldset>
	);
}

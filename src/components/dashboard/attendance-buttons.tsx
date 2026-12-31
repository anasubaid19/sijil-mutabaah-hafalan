import { PRESENSI_STATUSES, type PresensiStatus } from "@/lib/attendance";
import { cn } from "@/lib/utils";

const ACTIVE: Record<PresensiStatus, string> = {
	Hadir: "border-dash-hadir-ink bg-dash-hadir text-dash-hadir-ink",
	Izin: "border-dash-izin-ink bg-dash-izin text-dash-izin-ink",
	Sakit: "border-dash-sakit-ink bg-dash-sakit text-dash-sakit-ink",
	Alpha: "border-dash-alpha-ink bg-dash-alpha text-dash-alpha-ink",
};

const SIZES = {
	/** Phone list: letters only, the column headers carry the words. */
	touch: { group: "flex gap-1", button: "size-11 text-[0.9375rem]" },
	/** Desktop list; grows on tablets, where it is used with a finger. */
	compact: {
		group: "flex gap-1.5",
		button: "size-9 text-[0.8125rem] pointer-coarse:size-11",
	},
	/** Student sheet: full words. */
	full: { group: "grid grid-cols-4 gap-2", button: "h-12 text-[0.9375rem]" },
};

type Props = {
	name: string;
	status: string | undefined;
	size: keyof typeof SIZES;
	disabled?: boolean;
	onChange: (status: PresensiStatus) => void;
};

export function AttendanceButtons({
	name,
	status,
	size,
	disabled,
	onChange,
}: Props) {
	return (
		<fieldset className={cn("min-w-0 shrink-0", SIZES[size].group)}>
			<legend className="sr-only">Presensi {name}</legend>
			{PRESENSI_STATUSES.map((option) => {
				const isActive = status === option;
				return (
					<button
						key={option}
						type="button"
						title={size === "full" ? undefined : option}
						aria-label={`${option}, ${name}`}
						aria-pressed={isActive}
						disabled={disabled}
						onClick={() => onChange(option)}
						className={cn(
							"rounded-lg border bg-card font-medium transition-colors duration-(--duration-micro) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:opacity-70 disabled:opacity-50",
							SIZES[size].button,
							isActive
								? cn("border-[1.5px] font-bold", ACTIVE[option])
								: "border-dash-control text-dash-muted hover:bg-dash-segment/60",
						)}
					>
						{size === "full" ? option : option[0]}
					</button>
				);
			})}
		</fieldset>
	);
}

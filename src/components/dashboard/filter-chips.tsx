import type { StudentFilter } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { GROUP_COLORS, type GroupCounts } from "./session-cells";

export type ListFilter = StudentFilter | "semua";

const FILTERS: { id: ListFilter; label: string; short: string }[] = [
	{ id: "menunggu", label: "Menunggu", short: "Menunggu" },
	{ id: "sudah", label: "Sudah setor", short: "Sudah" },
	{ id: "absen", label: "Tidak hadir", short: "Absen" },
	{ id: "semua", label: "Semua", short: "Semua" },
];

type Props = {
	value: ListFilter;
	counts: GroupCounts;
	/** Shorter labels, so all four fit across a phone. */
	short?: boolean;
	onChange: (filter: ListFilter) => void;
};

export function FilterChips({ value, counts, short, onChange }: Props) {
	const total = counts.menunggu + counts.sudah + counts.absen;
	return (
		<fieldset
			className={cn(
				"flex min-w-0 gap-1",
				short
					? "-mx-4 overflow-x-auto px-4 [scrollbar-width:none] min-[375px]:justify-between"
					: "flex-wrap",
			)}
		>
			<legend className="sr-only">Saring daftar siswa</legend>
			{FILTERS.map((filter) => {
				const isActive = value === filter.id;
				return (
					<button
						key={filter.id}
						type="button"
						aria-pressed={isActive}
						aria-label={`${filter.label}, ${filter.id === "semua" ? total : counts[filter.id]} siswa`}
						onClick={() => onChange(filter.id)}
						className={cn(
							"flex shrink-0 items-center whitespace-nowrap rounded-full tabular-nums transition-colors duration-(--duration-micro) focus-visible:outline-2 focus-visible:outline-primary",
							short
								? "h-11 gap-1 px-2 text-[0.8125rem]"
								: "h-10 gap-2 px-3.5 text-sm pointer-coarse:h-11",
							isActive
								? "bg-dash-segment font-semibold"
								: "text-dash-muted hover:text-foreground",
						)}
					>
						{filter.id !== "semua" && (
							<span
								aria-hidden
								className={cn(
									"size-2.5 rounded-[3px]",
									short && "size-2 rounded-[2px] max-[374px]:hidden",
									GROUP_COLORS[filter.id],
								)}
							/>
						)}
						{short ? filter.short : filter.label}{" "}
						{filter.id === "semua" ? total : counts[filter.id]}
					</button>
				);
			})}
		</fieldset>
	);
}

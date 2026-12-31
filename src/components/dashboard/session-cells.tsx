import type { StudentFilter } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export const GROUP_COLORS: Record<StudentFilter, string> = {
	sudah: "bg-primary",
	menunggu: "bg-dash-waiting",
	absen: "bg-dash-absent",
};

export type GroupCounts = Record<StudentFilter, number>;

const ORDER: StudentFilter[] = ["sudah", "menunggu", "absen"];
/** Above this many students the gaps shrink so the cells still fit a phone. */
const CROWDED = 40;

export function sessionHeadline({ menunggu, absen }: GroupCounts): string {
	if (menunggu > 0) return `${menunggu} siswa menunggu setor`;
	return absen > 0 ? "Semua yang hadir sudah setor" : "Semua siswa sudah setor";
}

/** The halaqah as a row of cells: one cell per student. */
export function SessionCells({
	counts,
	className,
}: {
	counts: GroupCounts;
	className?: string;
}) {
	const cells = ORDER.flatMap((group) =>
		Array.from({ length: counts[group] }, (_, i) => ({
			key: `${group}-${i}`,
			group,
		})),
	);
	return (
		<div
			role="img"
			aria-label={`${counts.sudah} sudah setor, ${counts.menunggu} menunggu, ${counts.absen} tidak hadir`}
			className={cn(
				"flex h-[1.125rem]",
				cells.length > CROWDED ? "gap-px" : "gap-[3px] md:gap-1.5",
				className,
			)}
		>
			{cells.map(({ key, group }) => (
				<span
					key={key}
					className={cn(
						"min-w-0 flex-1 rounded-[3px] transition-colors duration-(--duration-normal)",
						GROUP_COLORS[group],
					)}
				/>
			))}
		</div>
	);
}

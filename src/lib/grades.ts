export const GRADES = ["Jayyid", "Jayyid Jiddan", "Mumtaz", "Mutqin"] as const;

/** "Jayyid" still needs corrections; "Tidak Lancar" is the older vocabulary. */
const WEAK_GRADES: ReadonlySet<string> = new Set(["Jayyid", "Tidak Lancar"]);

export const isWeakGrade = (grade: string): boolean => WEAK_GRADES.has(grade);

/** Covers both vocabularies, since stored records can hold either. */
export const GRADE_COLORS: Record<string, string> = {
	Jayyid: "bg-system-red/15 text-system-red",
	"Jayyid Jiddan": "bg-system-orange/15 text-system-orange",
	Mumtaz: "bg-system-green/15 text-system-green",
	Mutqin: "bg-primary/15 text-primary",
	Lancar: "bg-system-green/15 text-system-green",
	"Mulai Lancar": "bg-system-orange/15 text-system-orange",
	"Tidak Lancar": "bg-system-red/15 text-system-red",
};

interface DatedRecord {
	tanggal: string;
	createdAt?: string;
}

export function chronologically(a: DatedRecord, b: DatedRecord): number {
	return (
		a.tanggal.localeCompare(b.tanggal) ||
		(a.createdAt ?? "").localeCompare(b.createdAt ?? "")
	);
}

export function latestRecord<T extends DatedRecord>(
	records: readonly T[],
): T | undefined {
	return [...records].sort(chronologically).at(-1);
}

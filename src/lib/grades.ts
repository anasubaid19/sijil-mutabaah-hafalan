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

/** The badge colours as plain CSS colours, for charts. */
export const GRADE_FILLS: Record<string, string> = {
	Jayyid: "var(--system-red)",
	"Jayyid Jiddan": "var(--system-orange)",
	Mumtaz: "var(--system-green)",
	Mutqin: "var(--primary)",
	Lancar: "var(--system-green)",
	"Mulai Lancar": "var(--system-orange)",
	"Tidak Lancar": "var(--system-red)",
};

/** How often each grade occurs, weakest first; unknown grades come last. */
export function countGrades(
	records: readonly { status: string }[],
): { name: string; value: number }[] {
	const order = Object.keys(GRADE_FILLS);
	const rank = (name: string) =>
		order.includes(name) ? order.indexOf(name) : order.length;
	const names = [...new Set(records.map((r) => r.status))];
	return names
		.sort((a, b) => rank(a) - rank(b))
		.map((name) => ({
			name,
			value: records.filter((r) => r.status === name).length,
		}));
}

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

import { juzForPage } from "@/lib/mushaf-pages";

// Fictional student for the hero illustration. The app draws the same map from
// real submissions in components/hafalan-map.tsx.

export type SampleStatus = "empty" | "done" | "review" | "today";

const TODAY_PAGE = 90;
const FIRST_LATE_JUZ = 28;
const NEEDS_REVIEW: ReadonlySet<number> = new Set([
	35, 36, 47, 78, 572, 573, 574, 585,
]);

export function sampleStatus(page: number): SampleStatus {
	if (page === TODAY_PAGE) return "today";
	const isMemorised = page < TODAY_PAGE || juzForPage(page) >= FIRST_LATE_JUZ;
	if (!isMemorised) return "empty";
	return NEEDS_REVIEW.has(page) ? "review" : "done";
}

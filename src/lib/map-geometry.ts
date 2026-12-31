import { pagesOfJuz, TOTAL_JUZ } from "./mushaf-pages";

export interface MapGeometry {
	width: number;
	cellHeight: number;
	gapX: number;
	gapY: number;
	radius: number;
}

const JUZ = Array.from({ length: TOTAL_JUZ }, (_, i) => i + 1);
const LONGEST_JUZ = Math.max(...JUZ.map((juz) => pagesOfJuz(juz).length));

const round = (value: number) => Number(value.toFixed(2));

export function mapHeight({ cellHeight, gapY }: MapGeometry): number {
	return LONGEST_JUZ * (cellHeight + gapY) - gapY;
}

/** Juz under a horizontal position (0–1). Juz 1 is on the right, as in a mushaf. */
export function juzAtFraction(fraction: number): number {
	const column = Math.floor(fraction * TOTAL_JUZ);
	return TOTAL_JUZ - Math.min(TOTAL_JUZ - 1, Math.max(0, column));
}

/**
 * One path per status keeps 604 cells down to a few DOM nodes. Cells are inset
 * by `radius`; a round-joined stroke of twice that width restores the size and
 * rounds the corners.
 */
export function buildMapPaths<Status extends string>(
	geometry: MapGeometry,
	statuses: readonly Status[],
	statusOf: (page: number) => Status,
): { status: Status; d: string }[] {
	const { width, cellHeight, gapX, gapY, radius } = geometry;
	const cellWidth = (width - (TOTAL_JUZ - 1) * gapX) / TOTAL_JUZ;
	const innerWidth = round(cellWidth - 2 * radius);
	const innerHeight = round(cellHeight - 2 * radius);

	const cells = JUZ.flatMap((juz) =>
		pagesOfJuz(juz).map((page, row) => {
			const x = round((TOTAL_JUZ - juz) * (cellWidth + gapX) + radius);
			const y = round(row * (cellHeight + gapY) + radius);
			return {
				status: statusOf(page),
				d: `M${x} ${y}h${innerWidth}v${innerHeight}h${-innerWidth}z`,
			};
		}),
	);

	return statuses.map((status) => ({
		status,
		d: cells
			.filter((cell) => cell.status === status)
			.map((cell) => cell.d)
			.join(""),
	}));
}

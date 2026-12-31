import { expect, test } from "bun:test";
import { buildMapPaths, juzAtFraction, mapHeight } from "./map-geometry";

const GEOMETRY = { width: 1280, cellHeight: 15, gapX: 6, gapY: 4, radius: 3 };

test("draws each of the 604 pages exactly once", () => {
	const paths = buildMapPaths(GEOMETRY, ["odd", "even"], (page) =>
		page % 2 ? "odd" : "even",
	);
	expect(paths.map((p) => p.d.match(/M/g)?.length)).toEqual([302, 302]);
});

test("places page 1 top right and page 604 at the bottom left", () => {
	const at = (target: number) =>
		buildMapPaths(GEOMETRY, ["hit"], (page) =>
			page === target ? "hit" : ("miss" as "hit"),
		)[0].d
			.match(/^M([\d.]+) ([\d.]+)/)
			?.slice(1)
			.map(Number) ?? [];
	expect(at(1)[0]).toBeGreaterThan(1200);
	expect(at(1)[1]).toBe(3);
	expect(at(604)[0]).toBe(3);
	expect(at(604)[1]).toBe(mapHeight(GEOMETRY) - 15 + 3);
});

test("maps a horizontal position to its juz", () => {
	expect(juzAtFraction(0)).toBe(30);
	expect(juzAtFraction(0.999)).toBe(1);
	expect(juzAtFraction(1)).toBe(1);
	expect(juzAtFraction(-0.1)).toBe(30);
	expect(juzAtFraction(0.5)).toBe(15);
});

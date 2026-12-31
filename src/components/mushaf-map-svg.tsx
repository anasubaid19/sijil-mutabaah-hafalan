import { buildMapPaths, type MapGeometry, mapHeight } from "@/lib/map-geometry";

type Props<Status extends string> = {
	geometry: MapGeometry;
	/** Fill and stroke classes per status. */
	colors: Record<Status, string>;
	statusOf: (page: number) => Status;
	className?: string;
};

/** Decorative drawing of the mushaf: one column per juz, one cell per page. */
export function MushafMapSvg<Status extends string>({
	geometry,
	colors,
	statusOf,
	className,
}: Props<Status>) {
	const statuses = Object.keys(colors) as Status[];
	return (
		<svg
			viewBox={`0 0 ${geometry.width} ${mapHeight(geometry)}`}
			aria-hidden="true"
			strokeWidth={geometry.radius * 2}
			strokeLinejoin="round"
			className={className}
		>
			{buildMapPaths(geometry, statuses, statusOf).map(({ status, d }) => (
				<path key={status} d={d} className={colors[status]} />
			))}
		</svg>
	);
}

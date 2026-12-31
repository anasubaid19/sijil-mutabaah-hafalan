import { MushafMapSvg } from "@/components/mushaf-map-svg";
import type { MapGeometry } from "@/lib/map-geometry";
import { type SampleStatus, sampleStatus } from "./sample-map";

const WIDE: MapGeometry = {
	width: 1280,
	cellHeight: 15,
	gapX: 6,
	gapY: 4,
	radius: 3,
};
const COMPACT: MapGeometry = {
	width: 350,
	cellHeight: 8,
	gapX: 2,
	gapY: 3,
	radius: 1.5,
};

const LEGEND: readonly { status: SampleStatus; label: string; swatch: string }[] =
	[
		{ status: "done", label: "Hafal", swatch: "bg-white" },
		{
			status: "review",
			label: "Perlu diulang",
			swatch: "bg-(--landing-map-review)",
		},
		{
			status: "today",
			label: "Setoran hari ini",
			swatch: "bg-(--landing-saffron)",
		},
		{
			status: "empty",
			label: "Belum dihafal",
			swatch: "bg-(--landing-map-empty)",
		},
	];

const CELL_COLOR: Record<SampleStatus, string> = {
	empty: "fill-(--landing-map-empty) stroke-(--landing-map-empty)",
	done: "fill-white stroke-white",
	review: "fill-(--landing-map-review) stroke-(--landing-map-review)",
	today: "fill-(--landing-saffron) stroke-(--landing-saffron)",
};

const JUZ_LABELS = Array.from({ length: 30 }, (_, i) => 30 - i);
const isCompactLabel = (juz: number) => juz === 1 || juz % 5 === 0;

export function HafalanMapFigure() {
	return (
		<figure>
			<div
				aria-hidden="true"
				className="mb-2 grid grid-cols-30 gap-x-[2px] text-center text-xs tabular-nums sm:gap-x-[0.47%]"
			>
				{JUZ_LABELS.map((juz) => (
					<span
						key={juz}
						className={
							isCompactLabel(juz)
								? "flex justify-center"
								: "invisible flex justify-center md:visible"
						}
					>
						{juz}
					</span>
				))}
			</div>
			<MushafMapSvg
				geometry={COMPACT}
				colors={CELL_COLOR}
				statusOf={sampleStatus}
				className="block h-auto w-full sm:hidden"
			/>
			<MushafMapSvg
				geometry={WIDE}
				colors={CELL_COLOR}
				statusOf={sampleStatus}
				className="hidden h-auto w-full sm:block"
			/>
			<figcaption className="mt-6 flex flex-col gap-4 text-sm leading-6 xl:flex-row xl:justify-between">
				<span>
					Contoh peta hafalan seorang santri. Satu kolom satu juz, satu kotak
					satu halaman.
				</span>
				<ul className="grid grid-cols-2 gap-x-7 gap-y-1 sm:flex">
					{LEGEND.map((item) => (
						<li key={item.status} className="flex items-center gap-2">
							<span
								aria-hidden="true"
								className={`h-3 w-4 rounded-[3px] ${item.swatch}`}
							/>
							{item.label}
						</li>
					))}
				</ul>
			</figcaption>
		</figure>
	);
}

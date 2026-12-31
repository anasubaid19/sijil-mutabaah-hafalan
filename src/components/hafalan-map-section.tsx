import { type ComponentProps, useEffect, useRef } from "react";
import { HafalanMap } from "./hafalan-map";

/** Link hash that opens the map straight away. */
export const MAP_HASH = "peta-hafalan";

type Props = ComponentProps<typeof HafalanMap> & {
	/** Open the map and bring it into view when it first appears. */
	revealed: boolean;
};

export function HafalanMapSection({ revealed, ...map }: Props) {
	const ref = useRef<HTMLDetailsElement>(null);

	useEffect(() => {
		const section = ref.current;
		if (!revealed || !section) return;
		section.open = true;
		section.querySelector("summary")?.focus({ preventScroll: true });
		section.scrollIntoView({ block: "start" });
	}, [revealed]);

	return (
		<details
			ref={ref}
			id={MAP_HASH}
			className="scroll-mt-20 rounded-lg bg-muted/50"
		>
			<summary className="flex min-h-11 cursor-pointer items-center rounded-lg px-4 py-2.5 text-sm font-semibold">
				Peta hafalan per halaman
			</summary>
			<div className="px-4 pt-2 pb-4">
				<HafalanMap {...map} />
			</div>
		</details>
	);
}

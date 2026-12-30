// Screenshots of the real app, taken with fictional seed data (scripts/seed-qa.ts).
// Retake them whenever either dashboard changes visibly.

interface ScreenshotProps {
	name: "musyrif" | "musyrif-mobile" | "parent";
	alt: string;
	width: number;
	height: number;
}

function Screenshot({ name, alt, width, height }: ScreenshotProps) {
	return (
		<>
			<img
				src={`/landing/${name}-light.webp`}
				alt={alt}
				width={width}
				height={height}
				loading="lazy"
				className="block h-auto w-full outline-none dark:hidden"
			/>
			<img
				src={`/landing/${name}-dark.webp`}
				alt={alt}
				width={width}
				height={height}
				loading="lazy"
				className="hidden h-auto w-full outline-none dark:block"
			/>
		</>
	);
}

const FRAME =
	"overflow-hidden border bg-card shadow-[var(--shadow-overlay)]";

const MUSYRIF_ALT =
	"Dasbor musyrif: ringkasan kehadiran dan setoran hari ini serta presensi santri";

export function DashboardPreview() {
	return (
		<div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
			<figure className="mx-auto w-full max-w-64 sm:max-w-none">
				<div className={`${FRAME} hidden rounded-2xl sm:block`}>
					<Screenshot
						name="musyrif"
						alt={MUSYRIF_ALT}
						width={1280}
						height={800}
					/>
				</div>
				<div className={`${FRAME} rounded-[1.75rem] sm:hidden`}>
					<Screenshot
						name="musyrif-mobile"
						alt={MUSYRIF_ALT}
						width={390}
						height={844}
					/>
				</div>
				<figcaption className="mt-3 text-center text-footnote text-foreground/60">
					Dasbor musyrif
				</figcaption>
			</figure>
			<figure className="mx-auto w-full max-w-64">
				<div className={`${FRAME} rounded-[1.75rem]`}>
					<Screenshot
						name="parent"
						alt="Portal orang tua: perkembangan hafalan anak, hafalan terakhir, kehadiran, dan riwayat setoran"
						width={390}
						height={844}
					/>
				</div>
				<figcaption className="mt-3 text-center text-footnote text-foreground/60">
					Portal orang tua
				</figcaption>
			</figure>
		</div>
	);
}

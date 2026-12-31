import { cn } from "@/lib/utils";

// Screenshots of the real app, taken with fictional seed data (scripts/seed-qa.ts).
// Retake them whenever either dashboard changes visibly.
const SCREENSHOTS = {
	musyrif: {
		alt: "Beranda ustadz: ringkasan kehadiran dan setoran hari ini serta presensi santri",
		width: 1280,
		height: 800,
	},
	"musyrif-mobile": {
		alt: "Beranda ustadz di ponsel: ringkasan hari ini dan presensi santri",
		width: 390,
		height: 844,
	},
	parent: {
		alt: "Portal orang tua: perkembangan hafalan anak, hafalan terakhir, kehadiran, dan riwayat setoran",
		width: 390,
		height: 844,
	},
} as const;

const THEMES = [
	{ theme: "light", visibility: "dark:hidden" },
	{ theme: "dark", visibility: "hidden dark:block" },
] as const;

interface ScreenshotProps {
	name: keyof typeof SCREENSHOTS;
	className?: string;
}

export function Screenshot({ name, className }: ScreenshotProps) {
	return (
		<div className={cn("overflow-hidden", className)}>
			{THEMES.map(({ theme, visibility }) => (
				<img
					key={theme}
					{...SCREENSHOTS[name]}
					src={`/landing/${name}-${theme}.webp`}
					loading="lazy"
					className={cn("h-auto w-full outline-none", visibility)}
				/>
			))}
		</div>
	);
}

import type { FeatureSampleKind } from "./landing-content";

type BarTone = "done" | "today" | "empty" | "review";

const TONE: Record<BarTone, string> = {
	done: "bg-(--landing-blue-text)",
	today: "bg-(--landing-saffron)",
	empty: "bg-(--landing-sky)",
	review: "bg-(--landing-soft)",
};

const ZIYADAH: readonly BarTone[] = [
	...Array<BarTone>(7).fill("done"),
	"today",
	"empty",
	"empty",
];
const MURAJAAH: readonly BarTone[] = [
	"done",
	"done",
	"review",
	"done",
	"done",
	"done",
	"review",
	"review",
	"done",
	"done",
];

function Bars({ tones }: { tones: readonly BarTone[] }) {
	return (
		<div className="flex gap-1.5">
			{tones.map((tone, i) => (
				// Static decoration: the order never changes, so the index is a stable key.
				<span key={i} className={`h-11 flex-1 rounded ${TONE[tone]}`} />
			))}
		</div>
	);
}

function Attendance() {
	return (
		<div className="flex gap-1.5 text-lg font-semibold">
			<span className="flex h-14 flex-1 items-center justify-center rounded-xl border-2 border-[#1e8e3e] bg-[#c9efd3] text-[#0f5c27]">
				H
			</span>
			{["I", "S", "A"].map((status) => (
				<span
					key={status}
					className="flex h-14 flex-1 items-center justify-center rounded-xl bg-(--landing-tint) text-(--landing-body)"
				>
					{status}
				</span>
			))}
		</div>
	);
}

function Report() {
	return (
		<div className="h-26 rounded-lg bg-(--landing-tint) p-5">
			<div className="flex items-center gap-2.5">
				<span className="size-6 rounded-md bg-(--landing-blue-text)" />
				<span className="grid gap-1.5">
					<span className="h-2 w-30 rounded-full bg-(--landing-ink)" />
					<span className="h-1.5 w-20 rounded-full bg-(--landing-soft)" />
				</span>
			</div>
			<span className="mt-4.5 block h-1.5 rounded-full bg-(--landing-soft)" />
			<span className="mt-2.5 block h-1.5 w-3/4 rounded-full bg-(--landing-soft)" />
		</div>
	);
}

/** Decorative miniature of what each feature records. */
export function FeatureSample({ kind }: { kind: FeatureSampleKind }) {
	return (
		<div aria-hidden="true" className="w-full max-w-[17.125rem]">
			{kind === "ziyadah" && <Bars tones={ZIYADAH} />}
			{kind === "murajaah" && <Bars tones={MURAJAAH} />}
			{kind === "presensi" && <Attendance />}
			{kind === "laporan" && <Report />}
		</div>
	);
}

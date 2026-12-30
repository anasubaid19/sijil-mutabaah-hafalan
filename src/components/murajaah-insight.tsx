import { useState } from "react";
import {
	type AyatRange,
	getSurahReviews,
	mostReviewed,
	type ReviewRecord,
	type SurahReview,
} from "@/lib/murajaah-stats";

const COLLAPSED_COUNT = 5;
const FAVORITE_COUNT = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

interface MurajaahInsightProps {
	records: ReviewRecord[];
	today: string;
	onPick: (surahName: string, range: AyatRange) => void;
}

function formatRanges(ranges: AyatRange[]): string {
	return ranges
		.map(([start, end]) => (start === end ? `${start}` : `${start}–${end}`))
		.join(", ");
}

function sinceLabel(lastDate: string | null, today: string): string {
	if (!lastDate) return "Belum pernah diulang";
	const days = Math.round((Date.parse(today) - Date.parse(lastDate)) / DAY_MS);
	if (days <= 0) return "Diulang hari ini";
	return `Diulang ${days} hari lalu`;
}

function detail(review: SurahReview): string {
	const [gap] = review.unreviewed;
	if (gap && review.lastDate) {
		return `Ayat ${formatRanges(review.unreviewed)} belum diulang`;
	}
	return `Ayat ${formatRanges(review.memorized)}`;
}

export function MurajaahInsight({
	records,
	today,
	onPick,
}: MurajaahInsightProps) {
	const [showAll, setShowAll] = useState(false);
	const reviews = getSurahReviews(records);
	const favorites = mostReviewed(reviews, FAVORITE_COUNT);
	const visible = showAll ? reviews : reviews.slice(0, COLLAPSED_COUNT);

	if (reviews.length === 0) {
		return (
			<p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-foreground/70">
				Belum ada setoran tercatat. Daftar surah yang jarang diulang muncul
				setelah setoran pertama.
			</p>
		);
	}

	return (
		<details className="rounded-xl bg-muted/50">
			<summary className="flex min-h-11 cursor-pointer items-center px-4 py-2.5 text-sm font-semibold">
				Riwayat murajaah: surah yang jarang dan sering diulang
			</summary>
			<div className="space-y-4 px-4 pb-4">
				<div>
					<h3 className="text-sm font-semibold">Paling lama tidak diulang</h3>
					<p className="text-xs text-foreground/70">
						Ketuk surah untuk mengisinya ke formulir.
					</p>
					<ul className="mt-2 divide-y divide-border">
						{visible.map((review) => (
							<li key={review.surah}>
								<button
									type="button"
									onClick={() =>
										onPick(
											review.name,
											review.unreviewed[0] ?? review.memorized[0] ?? [1, 1],
										)
									}
									className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
								>
									<span className="min-w-0">
										<span className="block text-sm font-medium">
											{review.name}
										</span>
										<span className="block text-xs text-foreground/70">
											{detail(review)}
										</span>
									</span>
									<span className="shrink-0 text-right text-xs">
										<span className="block font-semibold">
											{sinceLabel(review.lastDate, today)}
										</span>
										<span className="block tabular-nums text-foreground/70">
											{review.count} kali
										</span>
									</span>
								</button>
							</li>
						))}
					</ul>
					{reviews.length > COLLAPSED_COUNT && (
						<button
							type="button"
							aria-expanded={showAll}
							onClick={() => setShowAll(!showAll)}
							className="min-h-11 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
						>
							{showAll
								? "Tampilkan lebih sedikit"
								: `Lihat semua ${reviews.length} surah`}
						</button>
					)}
				</div>

				{favorites.length > 0 && (
					<div>
						<h3 className="text-sm font-semibold">Paling sering diulang</h3>
						<ul className="mt-2 flex flex-wrap gap-2">
							{favorites.map((review) => (
								<li
									key={review.surah}
									className="rounded-full bg-card px-3 py-1 text-xs font-medium"
								>
									{review.name}, {review.count} kali
								</li>
							))}
						</ul>
					</div>
				)}

				<p className="text-xs text-foreground/70">
					Dihitung dari setoran yang tercatat di Sijil. Hafalan sebelum memakai
					Sijil belum ikut.
				</p>
			</div>
		</details>
	);
}

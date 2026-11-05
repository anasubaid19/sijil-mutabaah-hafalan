import { Cancel01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import {
	RELEASES,
	releasesForAccount,
	type UnseenRelease,
	selectUnseenRelease,
} from "@/lib/release-notes";

const STORAGE_KEY = "sijil_release_seen_id";
// Forms where a setoran is being typed: keep the screen calm, show the banner elsewhere.
const HIDDEN_ON = ["/ziyadah", "/murajaah"];

function formatReleaseDate(date: string) {
	// Tengah hari lokal supaya tanggal tidak bergeser ke hari sebelumnya.
	return new Date(`${date}T12:00:00`).toLocaleDateString("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});
}

export function ReleaseNotesBanner() {
	const [release, setRelease] = useState<UnseenRelease | null>(null);
	const [expanded, setExpanded] = useState(false);
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const { data: session, isPending } = authClient.useSession();
	const accountCreatedAt = session?.user.createdAt;

	useEffect(() => {
		if (isPending) return;
		const lastSeen = localStorage.getItem(STORAGE_KEY);
		if (lastSeen === RELEASES[0]?.id) return;

		const relevant = releasesForAccount(RELEASES, accountCreatedAt);
		const unseen = selectUnseenRelease(relevant, lastSeen);
		if (!unseen) {
			// Tidak ada poin untuk ditampilkan; tetap catat rilis terbaru supaya
			// rilis lama tidak muncul lagi di pembaruan berikutnya.
			if (RELEASES[0]) localStorage.setItem(STORAGE_KEY, RELEASES[0].id);
			return;
		}
		setRelease(unseen);
	}, [isPending, accountCreatedAt]);

	function dismiss() {
		if (release) localStorage.setItem(STORAGE_KEY, release.acknowledgeId);
		setRelease(null);
	}

	if (!release || HIDDEN_ON.some((path) => pathname.startsWith(path))) {
		return null;
	}

	const extraCount = release.items.length - 1 + release.hiddenCount;

	return (
		<section
			aria-label="Informasi perubahan aplikasi"
			className="border-b border-info/20 bg-info-subtle px-3 text-info-subtle-foreground md:px-6"
		>
			<div className="flex min-h-11 items-center gap-1 sm:min-h-10 sm:gap-2.5">
				<HugeiconsIcon
					icon={InformationCircleIcon}
					strokeWidth={1.8}
					className="size-4.5 shrink-0"
					aria-hidden
				/>
				<p className="min-w-0 flex-1 truncate text-[0.8125rem]">
					<span className="font-semibold">Yang baru:</span> {release.title}
				</p>
				<button
					type="button"
					onClick={() => setExpanded((v) => !v)}
					aria-expanded={expanded}
					aria-controls="release-notes-detail"
					className="inline-flex min-h-11 shrink-0 items-center rounded-[0.5rem] px-3 text-[0.8125rem] font-medium underline-offset-2 hover:bg-info/15 hover:underline sm:min-h-8 sm:px-2"
				>
					{expanded ? "Tutup detail" : "Selengkapnya"}
				</button>
				<button
					type="button"
					onClick={dismiss}
					aria-label="Tutup info perubahan"
					className="inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-info/15 active:bg-info/25 sm:size-8"
				>
					<HugeiconsIcon
						icon={Cancel01Icon}
						strokeWidth={2}
						className="size-4"
						aria-hidden
					/>
				</button>
			</div>
			{expanded && (
				<div id="release-notes-detail" className="space-y-1.5 pb-3 pl-7">
					<p className="text-xs opacity-80">{formatReleaseDate(release.date)}</p>
					<ul className="space-y-1 text-sm">
						{release.items.map((item) => (
							<li
								key={`${item.kind}-${item.text}`}
								className="flex flex-wrap items-baseline gap-x-2"
							>
								<span className="rounded-full bg-info/15 px-2 py-0.5 text-[11px] font-medium">
									{item.kind}
								</span>
								<span className="min-w-0">{item.text}</span>
							</li>
						))}
					</ul>
					{release.hiddenCount > 0 && (
						<p className="text-xs opacity-80">
							+{release.hiddenCount} perubahan lain juga sudah aktif.
						</p>
					)}
				</div>
			)}
			{!expanded && extraCount > 0 && (
				<span className="sr-only">{extraCount} poin perubahan lain tersedia.</span>
			)}
		</section>
	);
}

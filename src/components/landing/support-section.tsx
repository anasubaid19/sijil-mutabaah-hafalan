import { DONATION_URL } from "./landing-content";

export function SupportSection() {
	return (
		<section
			id="dukungan"
			aria-labelledby="dukungan-heading"
			className="grid scroll-mt-8 gap-4 border-t border-(--landing-night-line) pt-9 lg:grid-cols-[23rem_minmax(0,35rem)_auto] lg:justify-between lg:gap-8"
		>
			<h2
				id="dukungan-heading"
				className="text-[1.375rem] font-semibold leading-snug lg:text-2xl"
			>
				In syaa Allah, Sijil gratis
			</h2>
			<p className="leading-relaxed text-(--landing-night-body)">
				Jika Anda ingin membantu biaya server dan pengembangan Sijil, Anda bisa
				berdonasi lewat Trakteer. Donasi bersifat sukarela.
			</p>
			<a
				href={DONATION_URL}
				target="_blank"
				rel="noopener noreferrer"
				className="landing-button landing-button-outline self-start sm:justify-self-start"
			>
				Donasi lewat Trakteer
				<span className="sr-only"> (membuka tab baru)</span>
			</a>
		</section>
	);
}

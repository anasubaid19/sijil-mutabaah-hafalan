import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DONATION_URL = "https://trakteer.id/m_anas_ubaidillah/gift";

export function SupportSection({ className }: { className?: string }) {
	return (
		<section
			id="dukungan"
			aria-labelledby="dukungan-heading"
			className={cn("scroll-mt-20 py-14", className)}
		>
			<div className="grid gap-6 border-t pt-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-12">
				<div className="max-w-2xl">
					<h2 id="dukungan-heading" className="text-title">
						In syaa Allah, Sijil gratis
					</h2>
					<p className="mt-3 text-body text-foreground/70">
						Jika Anda ingin membantu biaya server dan pengembangan Sijil, Anda
						bisa berdonasi lewat Trakteer. Donasi bersifat sukarela.
					</p>
				</div>
				<a
					href={DONATION_URL}
					target="_blank"
					rel="noopener noreferrer"
					className={buttonVariants({ size: "xl", variant: "outline" })}
				>
					Donasi lewat Trakteer
					<span className="sr-only"> (membuka tab baru)</span>
				</a>
			</div>
		</section>
	);
}

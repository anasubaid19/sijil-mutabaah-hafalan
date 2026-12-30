import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
	BENEFITS,
	DONATION_URL,
	FAQS,
	FEATURES,
	STEPS,
} from "./landing-content";
import { DashboardPreview } from "./dashboard-preview";
import { SupportSection } from "./support-section";

const CONTAINER = "mx-auto w-full max-w-6xl px-5 sm:px-8";

export function LandingPage() {
	return (
		<div className="min-h-dvh">
			<a
				href="#konten"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-label focus:ring-2 focus:ring-ring"
			>
				Lewati ke konten
			</a>
			<LandingHeader />
			<main id="konten" tabIndex={-1}>
				<Hero />
				<Features />
				<Benefits />
				<Steps />
				<Faq />
				<ClosingCta />
				<SupportSection className={CONTAINER} />
			</main>
			<footer className="border-t py-8">
				<p className={cn(CONTAINER, "text-footnote text-foreground/60")}>
					Sijil Mutaba'ah, pencatat tahsin dan hafalan Al-Quran
				</p>
			</footer>
		</div>
	);
}

function LandingHeader() {
	return (
		<header className="material-bar sticky top-0 z-40 border-b">
			<nav
				aria-label="Navigasi utama"
				className={cn(CONTAINER, "flex h-16 items-center justify-between gap-4")}
			>
				<Link to="/" className="flex min-h-11 items-center gap-2.5 text-headline">
					<img
						src="/logo-sijil-v3.svg"
						alt=""
						width={32}
						height={32}
						className="size-8 outline-none"
					/>
					<span className="sr-only whitespace-nowrap min-[375px]:not-sr-only">
						Sijil Mutaba'ah
					</span>
				</Link>
				<div className="flex items-center gap-6">
					<a
						href="#fitur"
						className="hidden text-label text-foreground/70 hover:text-foreground md:block"
					>
						Fitur
					</a>
					<a
						href="#manfaat"
						className="hidden text-label text-foreground/70 hover:text-foreground md:block"
					>
						Manfaat
					</a>
					<a
						href="#tanya-jawab"
						className="hidden text-label text-foreground/70 hover:text-foreground md:block"
					>
						Tanya jawab
					</a>
					<div className="flex items-center gap-1.5 sm:gap-2">
						<a
							href={DONATION_URL}
							target="_blank"
							rel="noopener noreferrer"
							className={cn(
								buttonVariants({ size: "sm", variant: "outline" }),
								"px-3 sm:px-3.5",
							)}
						>
							Donasi
							<span className="sr-only"> (membuka tab baru)</span>
						</a>
						<Link
							to="/login"
							className={cn(buttonVariants({ size: "sm" }), "px-3 sm:px-3.5")}
						>
							Masuk
						</Link>
					</div>
				</div>
			</nav>
		</header>
	);
}

function Hero() {
	return (
		<section
			aria-labelledby="hero-heading"
			className={cn(CONTAINER, "py-14 sm:py-20")}
		>
			<div className="max-w-3xl">
				<p
					lang="ar"
					dir="rtl"
					className="w-fit font-arabic text-3xl leading-loose tracking-normal text-primary"
				>
					وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا
				</p>
				<p className="text-footnote text-foreground/60">QS. Al-Muzzammil: 4</p>
				<h1
					id="hero-heading"
					className="mt-6 text-balance text-[clamp(2.25rem,1.2rem+4.2vw,4rem)] font-bold leading-[1.05] tracking-[-0.035em]"
				>
					Setiap setoran hafalan tercatat rapi.
				</h1>
				<p className="mt-5 max-w-xl text-lead text-foreground/70">
					Sijil Mutaba'ah membantu ustadz mencatat ziyadah, murajaah, dan
					presensi halaqah, sekaligus membuat orang tua bisa mengikuti
					perkembangan anaknya.
				</p>
				<div className="mt-8 flex flex-col gap-3 sm:flex-row">
					<Link to="/register" className={buttonVariants({ size: "xl" })}>
						Mulai mencatat
					</Link>
					<Link
						to="/login"
						search={{ tab: "orangtua" }}
						className={buttonVariants({ size: "xl", variant: "outline" })}
					>
						Pantau dengan ID Siswa
					</Link>
				</div>
				<p className="mt-3 text-footnote text-foreground/60">
					Orang tua yang ingin mencatat sendiri hafalan anaknya, pilih "Mulai
					mencatat".
				</p>
			</div>
			<div className="mt-14">
				<DashboardPreview />
			</div>
		</section>
	);
}

function Features() {
	return (
		<section
			id="fitur"
			aria-labelledby="fitur-heading"
			className={cn(CONTAINER, "scroll-mt-20 py-14")}
		>
			<h2 id="fitur-heading" className="text-large-title">
				Yang bisa dilakukan
			</h2>
			<ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{FEATURES.map((feature) => (
					<li
						key={feature.title}
						className="rounded-2xl bg-card p-6 shadow-[var(--shadow-surface)]"
					>
						<span
							className={`flex size-11 items-center justify-center rounded-xl ${feature.tint}`}
						>
							<HugeiconsIcon
								icon={feature.icon}
								strokeWidth={1.8}
								aria-hidden="true"
							/>
						</span>
						<h3 className="mt-4 text-headline">{feature.title}</h3>
						<p className="mt-2 text-label font-normal text-foreground/70">
							{feature.description}
						</p>
					</li>
				))}
			</ul>
		</section>
	);
}

function Benefits() {
	return (
		<section
			id="manfaat"
			aria-labelledby="manfaat-heading"
			className={cn(CONTAINER, "scroll-mt-20 py-14")}
		>
			<h2 id="manfaat-heading" className="text-large-title">
				Manfaatnya
			</h2>
			<div className="mt-8 grid gap-4 md:grid-cols-2">
				{BENEFITS.map((group) => (
					<div
						key={group.audience}
						className="rounded-2xl bg-card p-6 shadow-[var(--shadow-surface)] sm:p-8"
					>
						<h3 className="text-subtitle">{group.audience}</h3>
						<ul className="mt-5 space-y-3">
							{group.points.map((point) => (
								<li key={point} className="flex gap-3">
									<HugeiconsIcon
										icon={CheckmarkCircle02Icon}
										className="mt-0.5 size-5 shrink-0 text-system-green"
										aria-hidden="true"
									/>
									<span className="text-body">{point}</span>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</section>
	);
}

function Steps() {
	return (
		<section
			aria-labelledby="mulai-heading"
			className={cn(CONTAINER, "py-14")}
		>
			<h2 id="mulai-heading" className="text-large-title">
				Mulai dalam tiga langkah
			</h2>
			<ol className="mt-8 grid gap-8 md:grid-cols-3">
				{STEPS.map((step, i) => (
					<li key={step.title} className="border-t-2 border-primary pt-4">
						<p className="text-footnote font-semibold text-primary">
							Langkah {i + 1}
						</p>
						<h3 className="mt-1 text-headline">{step.title}</h3>
						<p className="mt-2 text-label font-normal text-foreground/70">
							{step.description}
						</p>
					</li>
				))}
			</ol>
		</section>
	);
}

function Faq() {
	return (
		<section
			id="tanya-jawab"
			aria-labelledby="faq-heading"
			className={cn(CONTAINER, "scroll-mt-20 py-14")}
		>
			<h2 id="faq-heading" className="text-large-title">
				Tanya jawab
			</h2>
			<div className="ios-list mt-8">
				{FAQS.map((faq) => (
					<details
						key={faq.question}
						className="group border-b last:border-b-0"
					>
						<summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-headline [&::-webkit-details-marker]:hidden">
							{faq.question}
							<span
								aria-hidden="true"
								className="text-2xl font-normal leading-none text-primary transition-transform duration-fast group-open:rotate-45"
							>
								+
							</span>
						</summary>
						<p className="px-5 pb-5 text-body text-foreground/70">
							{faq.answer}
						</p>
					</details>
				))}
			</div>
		</section>
	);
}

function ClosingCta() {
	return (
		<section aria-labelledby="cta-heading" className={cn(CONTAINER, "py-14")}>
			<div className="rounded-[1.75rem] bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
				<h2 id="cta-heading" className="text-large-title">
					Mulai catat hafalan hari ini
				</h2>
				<div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
					<Link
						to="/register"
						className={cn(
							buttonVariants({ size: "xl", variant: "secondary" }),
							"bg-white text-black hover:bg-white/90",
						)}
					>
						Buat akun
					</Link>
					<Link
						to="/login"
						className={cn(
							buttonVariants({ size: "xl", variant: "ghost" }),
							"text-primary-foreground hover:bg-white/15",
						)}
					>
						Sudah punya akun
					</Link>
				</div>
			</div>
		</section>
	);
}

import "@fontsource-variable/readex-pro";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { FeatureSample } from "./feature-sample";
import { HafalanMapFigure } from "./hafalan-map-figure";
import "./landing.css";
import {
	type Benefit,
	FAQS,
	FEATURES,
	PARENT_BENEFIT,
	STEPS,
	TEACHER_BENEFIT,
} from "./landing-content";
import { Screenshot } from "./screenshot";
import { SupportSection } from "./support-section";

const CONTAINER = "mx-auto w-full max-w-[85rem] px-5 sm:px-8 lg:px-10";

const NAV_LINKS = [
	{ href: "#fitur", label: "Fitur" },
	{ href: "#manfaat", label: "Manfaat" },
	{ href: "#tanya-jawab", label: "Tanya jawab" },
] as const;

export function LandingPage() {
	return (
		<div className="landing min-h-dvh overflow-x-clip">
			<a
				href="#konten"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-[#0e1f4d]"
			>
				Lewati ke konten
			</a>
			<LandingHeader />
			<main id="konten" tabIndex={-1} className="outline-none">
				<Hero />
				<Features />
				<Benefits />
				<Steps />
				<Faq />
				<Closing />
			</main>
			<footer className="bg-(--landing-night) pb-10 pt-6 text-sm text-(--landing-night-body)">
				<p className={CONTAINER}>
					Sijil Mutaba'ah, pencatat tahsin dan hafalan Al-Quran
				</p>
			</footer>
		</div>
	);
}

function LandingHeader() {
	return (
		<header className="bg-(--landing-blue) text-white">
			<nav
				aria-label="Navigasi utama"
				className={cn(
					CONTAINER,
					"flex items-center justify-between gap-4 pt-3.5 lg:pt-6",
				)}
			>
				<Link
					to="/"
					aria-label="Sijil Mutaba'ah"
					className="flex min-h-11 items-center gap-2 text-lg font-semibold lg:text-xl"
				>
					<img
						src="/logo-sijil-v3.svg"
						alt=""
						width={40}
						height={40}
						className="-ml-1 size-9 brightness-0 invert outline-none lg:size-10"
					/>
					<span className="hidden min-[360px]:inline">
						Sijil<span className="hidden sm:inline"> Mutaba'ah</span>
					</span>
				</Link>
				<div className="flex items-center gap-8">
					{NAV_LINKS.map((link) => (
						<a
							key={link.href}
							href={link.href}
							className="hidden min-h-11 items-center underline-offset-8 hover:underline md:flex"
						>
							{link.label}
						</a>
					))}
					<div className="flex gap-2.5">
						<a
							href="#dukungan"
							className="landing-button landing-button-sm landing-button-outline"
						>
							Donasi
						</a>
						<Link
							to="/login"
							className="landing-button landing-button-sm landing-button-white"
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
			className="bg-(--landing-blue) pb-11 pt-9 text-white lg:pt-19"
		>
			<div className={CONTAINER}>
				<div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)] lg:gap-12">
					<h1
						id="hero-heading"
						className="landing-hero-title max-w-[9.2em] lg:-ml-1"
					>
						Setiap setoran hafalan tercatat rapi.
					</h1>
					<div className="max-w-xl lg:pt-4">
						<p className="text-[1.0625rem] leading-relaxed lg:text-lg">
							Sijil Mutaba'ah membantu ustadz mencatat ziyadah, murajaah, dan
							presensi halaqah, sekaligus membuat orang tua bisa mengikuti
							perkembangan anaknya.
						</p>
						<div className="mt-6 grid gap-3">
							<Link
								to="/register"
								className="landing-button landing-button-white"
							>
								Mulai mencatat
							</Link>
							<Link
								to="/login"
								search={{ tab: "orangtua" }}
								className="landing-button landing-button-outline"
							>
								Pantau dengan ID Siswa
							</Link>
						</div>
					</div>
				</div>
				<div className="mt-14 lg:mt-24">
					<HafalanMapFigure />
				</div>
			</div>
		</section>
	);
}

function Features() {
	return (
		<section
			id="fitur"
			aria-labelledby="fitur-heading"
			className={cn(CONTAINER, "py-16 lg:pb-14 lg:pt-28")}
		>
			<h2 id="fitur-heading" className="landing-title">
				Yang dicatat di halaqah
			</h2>
			<ul className="mt-10 lg:mt-16">
				{FEATURES.map((feature) => (
					<li
						key={feature.title}
						className="grid gap-x-8 gap-y-3 border-t border-(--landing-line) py-6 lg:min-h-42 lg:grid-cols-[minmax(0,23rem)_minmax(0,30rem)_17.125rem] lg:justify-between lg:py-8"
					>
						<h3 className="text-[1.75rem] font-medium leading-tight tracking-[-0.025em] text-(--landing-blue-text) lg:pt-3 lg:text-[2.5rem]">
							{feature.title}
						</h3>
						<p className="max-w-prose leading-relaxed text-(--landing-body) lg:pt-2 lg:text-lg">
							{feature.description}
						</p>
						<div className="mt-2 flex items-center lg:mt-0">
							<FeatureSample kind={feature.sample} />
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}

function BenefitList({ id, benefit }: { id?: string; benefit: Benefit }) {
	return (
		<>
			<h2
				id={id}
				className="text-[2rem] font-semibold leading-[1.15] tracking-[-0.03em] lg:text-[2.75rem]"
			>
				{benefit.audience}
			</h2>
			<ul className="mt-6 grid gap-5 lg:text-lg">
				{benefit.points.map((point) => (
					<li key={point} className="flex gap-3.5 leading-normal">
						<span
							aria-hidden="true"
							className="h-6 w-2.5 shrink-0 rounded-[3px] bg-(--landing-blue-text)"
						/>
						{point}
					</li>
				))}
			</ul>
		</>
	);
}

function Benefits() {
	return (
		<section
			id="manfaat"
			aria-labelledby="manfaat-heading"
			className="overflow-hidden bg-(--landing-sky) pt-16 lg:pt-30"
		>
			<div className={CONTAINER}>
				<div className="grid gap-12 lg:grid-cols-[minmax(0,23.75rem)_minmax(0,1fr)] lg:gap-20">
					<div className="max-w-xl lg:pt-8">
						<BenefitList id="manfaat-heading" benefit={TEACHER_BENEFIT} />
					</div>
					<div>
						<Screenshot
							name="musyrif"
							className="hidden rounded-2xl sm:block lg:w-[70rem]"
						/>
						<Screenshot
							name="musyrif-mobile"
							className="mx-auto aspect-[300/470] max-w-75 rounded-[1.75rem] sm:hidden"
						/>
					</div>
				</div>
				<div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[22.5rem_minmax(0,30rem)] lg:gap-16 xl:grid-cols-[44rem_minmax(0,30rem)]">
					<div className="max-w-xl lg:order-2 lg:pb-20 lg:pt-15">
						<BenefitList benefit={PARENT_BENEFIT} />
						<h3 className="mt-10 text-xl font-semibold lg:mt-16 lg:text-2xl">
							Siap di ponsel
						</h3>
						<p className="mt-2.5 leading-relaxed text-(--landing-body) lg:text-lg">
							Bisa dipasang ke layar utama seperti aplikasi, dengan tampilan
							terang maupun gelap.
						</p>
					</div>
					<div className="mx-auto flex h-125 w-full max-w-75 items-start gap-[4%] overflow-hidden sm:h-150 sm:max-w-[44rem] lg:mx-0 lg:h-185">
						<Screenshot
							name="parent"
							className="flex-[36] rounded-t-[2rem]"
						/>
						<Screenshot
							name="musyrif-mobile"
							className="mt-28 hidden flex-[32] rounded-t-[1.75rem] sm:block lg:hidden xl:block"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}

function Steps() {
	return (
		<section
			aria-labelledby="mulai-heading"
			className={cn(CONTAINER, "py-16 lg:py-28")}
		>
			<h2 id="mulai-heading" className="landing-title">
				Mulai dalam tiga langkah
			</h2>
			<ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10 lg:mt-16 lg:gap-16">
				{STEPS.map((step, i) => (
					<li
						key={step.title}
						className="grid grid-cols-[3.75rem_minmax(0,1fr)] md:block"
					>
						<span
							aria-hidden="true"
							className="text-5xl font-semibold leading-none tracking-[-0.04em] text-(--landing-blue-text) lg:text-7xl"
						>
							{i + 1}
						</span>
						<div className="md:mt-4">
							<h3 className="text-xl font-semibold leading-snug lg:text-2xl">
								{step.title}
							</h3>
							<p className="mt-2 leading-relaxed text-(--landing-body) lg:text-lg">
								{step.description}
							</p>
						</div>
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
			className={cn(CONTAINER, "pb-16 lg:pb-30")}
		>
			<div className="grid gap-6 border-t border-(--landing-line) pt-14 lg:grid-cols-[minmax(18rem,1fr)_minmax(0,50rem)] lg:pt-22">
				<h2 id="faq-heading" className="landing-title lg:pt-2">
					Tanya jawab
				</h2>
				<div>
					{FAQS.map((faq, i) => (
						<details
							key={faq.question}
							open={i === 0}
							className="group border-t border-(--landing-line) first:border-t-0"
						>
							<summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.0625rem] font-medium leading-normal hover:text-(--landing-blue-text) lg:min-h-22 lg:text-[1.375rem] [&::-webkit-details-marker]:hidden">
								{faq.question}
								<span
									aria-hidden="true"
									className="relative mr-1 size-4 shrink-0 text-(--landing-blue-text)"
								>
									<span className="absolute inset-x-0 top-[7px] h-0.5 bg-current" />
									<span className="absolute inset-y-0 left-[7px] w-0.5 bg-current transition-transform duration-fast group-open:scale-y-0" />
								</span>
							</summary>
							<p className="max-w-[44rem] pb-8 leading-relaxed text-(--landing-body) lg:text-lg">
								{faq.answer}
							</p>
						</details>
					))}
				</div>
			</div>
		</section>
	);
}

function Closing() {
	return (
		<section
			aria-labelledby="cta-heading"
			className="bg-(--landing-night) pb-8 pt-12 text-white [--landing-button-border:var(--landing-night-outline)] lg:pt-14"
		>
			<div className={CONTAINER}>
				<figure className="ml-auto w-75 max-w-full lg:w-155">
					{/* Outlined from Amiri Quran so the harakat render the same on every device. */}
					<img
						src="/landing/al-muzzammil-4.svg"
						alt="وَرَتِّلِ ٱلْقُرْءَانَ تَرْتِيلًا"
						lang="ar"
						width={536}
						height={214}
						loading="lazy"
						className="h-auto w-full outline-none"
					/>
					<figcaption className="mt-2 text-right text-sm text-[#a9c3ff] lg:text-base">
						QS. Al-Muzzammil: 4
					</figcaption>
				</figure>
				<h2
					id="cta-heading"
					className="mt-6 max-w-[9em] text-[2.625rem] font-semibold leading-[1.08] tracking-[-0.04em] lg:text-[4rem]"
				>
					Mulai catat hafalan hari ini
				</h2>
				<div className="mt-8 flex flex-col gap-3 sm:flex-row">
					<Link
						to="/register"
						className="landing-button landing-button-saffron sm:min-w-50"
					>
						Buat akun
					</Link>
					<Link to="/login" className="landing-button landing-button-outline">
						Sudah punya akun
					</Link>
				</div>
				<div className="mt-20">
					<SupportSection />
				</div>
			</div>
		</section>
	);
}

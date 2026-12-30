import {
	BookOpen,
	CalendarCheck,
	File01Icon,
	Group01Icon,
	Repeat,
	SmartPhone01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

export interface Feature {
	title: string;
	description: string;
	icon: IconSvgElement;
	tint: string;
}

export const FEATURES: readonly Feature[] = [
	{
		title: "Ziyadah",
		description:
			"Catat hafalan baru per surah dan ayat, dengan mushaf di samping formulir dan posisi lanjutan yang disarankan otomatis.",
		icon: BookOpen,
		tint: "bg-system-blue/12 text-system-blue",
	},
	{
		title: "Murajaah",
		description:
			"Rekam ulangan hafalan beserta penilaiannya, sehingga bagian yang perlu diperkuat mudah terlihat.",
		icon: Repeat,
		tint: "bg-system-purple/12 text-system-purple",
	},
	{
		title: "Presensi",
		description:
			"Tandai kehadiran halaqah dalam beberapa ketukan, lalu ekspor rekapnya.",
		icon: CalendarCheck,
		tint: "bg-system-green/12 text-system-green",
	},
	{
		title: "Laporan",
		description:
			"Susun laporan perkembangan santri dalam bentuk PDF dengan identitas sekolah Anda.",
		icon: File01Icon,
		tint: "bg-system-orange/12 text-system-orange",
	},
	{
		title: "Portal orang tua",
		description:
			"Wali santri memantau setoran dan kehadiran anak cukup dengan ID Siswa dari ustadz.",
		icon: Group01Icon,
		tint: "bg-system-pink/12 text-system-pink",
	},
	{
		title: "Siap di ponsel",
		description:
			"Bisa dipasang ke layar utama seperti aplikasi, dengan tampilan terang maupun gelap.",
		icon: SmartPhone01Icon,
		tint: "bg-system-teal/12 text-system-teal",
	},
];

export const STEPS: readonly { title: string; description: string }[] = [
	{
		title: "Buat akun",
		description: "Ustadz maupun orang tua mendaftar dengan username dan email.",
	},
	{
		title: "Tambahkan santri atau anak",
		description: "Masukkan posisi hafalan dan target masing-masing.",
	},
	{
		title: "Catat setoran",
		description:
			"Setiap ziyadah, murajaah, dan presensi langsung tersusun menjadi riwayat.",
	},
];

export const BENEFITS: readonly { audience: string; points: string[] }[] = [
	{
		audience: "Untuk ustadz dan musyrif",
		points: [
			"Tidak perlu lagi menyalin catatan dari buku ke rekap",
			"Posisi terakhir tiap santri selalu terlihat saat setoran",
			"Laporan untuk sekolah atau wali siap dicetak",
		],
	},
	{
		audience: "Untuk orang tua",
		points: [
			"Tahu apa yang disetorkan anak dan bagaimana nilainya",
			"Melihat kehadiran dan progres menuju target",
			"Melihat cukup dengan ID Siswa; mencatat sendiri cukup buat akun",
		],
	},
];

export const FAQS: readonly { question: string; answer: string }[] = [
	{
		question: "Apa itu Sijil Mutaba'ah?",
		answer:
			"Aplikasi web untuk mencatat dan memantau tahsin serta hafalan Al-Quran di halaqah: setoran, penilaian, presensi, dan laporan dalam satu tempat.",
	},
	{
		question: "Apakah Sijil berbayar?",
		answer:
			"In syaa Allah gratis. Kalau ingin ikut membantu biaya server dan pengembangan, ada tautan donasi di bagian bawah halaman ini.",
	},
	{
		question: "Apakah perlu memasang aplikasi?",
		answer:
			"Tidak wajib. Sijil berjalan di browser, dan bisa ditambahkan ke layar utama ponsel bila ingin dibuka seperti aplikasi.",
	},
	{
		question: "Bisakah orang tua mencatat hafalan anak sendiri?",
		answer:
			"Bisa. Buat akun, lalu tambahkan nama anak Anda; tidak perlu ID dari siapa pun. Catatan di akun Anda terpisah dari catatan ustadz.",
	},
	{
		question: "Bagaimana melihat catatan dari ustadz?",
		answer:
			"Pilih tab Pantau Anak di halaman masuk, lalu isi ID Siswa yang diberikan ustadz pembimbing.",
	},
];

export const DONATION_URL = "https://trakteer.id/m_anas_ubaidillah/gift";

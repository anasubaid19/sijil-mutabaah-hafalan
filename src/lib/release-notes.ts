export type ReleaseItemKind =
	| "Fitur baru"
	| "Perbaikan"
	| "Peningkatan"
	| "Catatan";

export interface ReleaseItem {
	kind: ReleaseItemKind;
	text: string;
}

export interface ReleaseNote {
	/** Id unik rilis, dipakai untuk menandai banner sudah dibaca. */
	id: string;
	/** Tanggal rilis (YYYY-MM-DD). */
	date: string;
	title: string;
	items: ReleaseItem[];
}

/**
 * Narasi banner "Yang baru di Sijil". Dikelola manual oleh agen yang mengerjakan
 * perubahan, bukan diambil mentah dari pesan commit, supaya bahasanya jelas
 * untuk pengguna.
 *
 * Cara menambah rilis: taruh entri baru di paling atas daftar dengan `id` baru
 * (tanggal + topik singkat), lalu tulis 1–3 poin yang benar-benar dirasakan
 * pengguna. Banner hanya muncul untuk rilis di atas `id` yang terakhir ditutup
 * pengguna, jadi rilis lama tidak perlu dihapus.
 */
export const RELEASES: ReleaseNote[] = [
	{
		id: "2026-12-31-beranda-baru",
		date: "2026-12-31",
		title: "Beranda baru yang lebih ringkas",
		items: [
			{
				kind: "Peningkatan",
				text: "Beranda kini menampilkan siapa yang masih menunggu setor. Siswa yang paling lama belum setor ada di urutan teratas.",
			},
			{
				kind: "Peningkatan",
				text: "Di ponsel, presensi dan setoran punya tab sendiri. Ketuk nama siswa untuk mencatat ziyadah, murajaah, atau presensinya.",
			},
			{
				kind: "Fitur baru",
				text: "Setelah menyimpan setoran dari Beranda, Anda kembali ke Beranda dan melihat siapa giliran berikutnya.",
			},
		],
	},
	{
		id: "2026-12-31-peta-hafalan",
		date: "2026-12-31",
		title: "Peta hafalan per halaman mushaf",
		items: [
			{
				kind: "Fitur baru",
				text: "Halaman Murajaah dan portal orang tua kini menampilkan peta 604 halaman mushaf: mana yang sudah hafal, baru sebagian, perlu diulang, dan disetorkan hari ini.",
			},
			{
				kind: "Fitur baru",
				text: "Juz yang sudah dihafal sebelum memakai Sijil bisa ditandai di Edit Siswa supaya ikut tampil di peta.",
			},
			{
				kind: "Perbaikan",
				text: "Progres kini dihitung dari hafalan yang benar-benar selesai disetorkan: per halaman untuk target juz, per ayat untuk target surah. Persentase sebagian siswa bisa turun karena juz atau surah yang baru sebagian tidak lagi dihitung penuh.",
			},
			{
				kind: "Perbaikan",
				text: "Tombol Semua Hadir tidak lagi mengubah siswa yang sudah ditandai Izin, Sakit, atau Alpha.",
			},
			{
				kind: "Fitur baru",
				text: "ID Siswa bisa diganti dari daftar siswa bila tersebar ke orang yang tidak berhak.",
			},
		],
	},
	{
		id: "2026-12-30-riwayat-murajaah",
		date: "2026-12-30",
		title: "Lihat surah yang jarang dimurajaah",
		items: [
			{
				kind: "Fitur baru",
				text: "Halaman Murajaah kini menampilkan surah dan ayat yang paling lama tidak diulang, serta yang paling sering diulang, untuk tiap santri.",
			},
			{
				kind: "Perbaikan",
				text: "Saran ayat lanjutan murajaah sekarang juga memperhitungkan setoran jenis Sabqi dan Muraja'ah.",
			},
		],
	},
	{
		id: "2026-11-05-pembaruan-tampilan-migrasi-dan-perbaikan",
		date: "2026-11-05",
		title: "Pembaruan tampilan, migrasi, dan perbaikan",
		items: [
			{
				kind: "Fitur baru",
				text: "Desain baru bergaya Apple HIG/Liquid Glass diterapkan di seluruh halaman aplikasi.",
			},
			{
				kind: "Fitur baru",
				text: "Banner migrasi data dengan toggle admin dan pemblokiran penulisan data saat migrasi.",
			},
			{
				kind: "Fitur baru",
				text: "Pembaca PDF in-app yang responsif untuk melihat dokumen langsung di aplikasi.",
			},
			{
				kind: "Peningkatan",
				text: "Transisi UI lebih ringan, form setoran tunggal responsif, dan overflow horizontal diperbaiki.",
			},
			{
				kind: "Perbaikan",
				text: "Perbaikan dialog tambah siswa pada mode gelap, label Metode Target, garis sidebar, dan target sentuh yang lebih nyaman di perangkat mobile.",
			},
			{
				kind: "Catatan",
				text: "Banner Yang baru di Sijil menggantikan dialog rilis lama agar informasi lebih ringkas.",
			},
		],
	},
	{
		id: "2026-10-25-profil-sekolah-per-akun",
		date: "2026-10-25",
		title: "Profil sekolah kini tersimpan per akun",
		items: [
			{
				kind: "Perbaikan",
				text: "Logo, nama yayasan, dan nama sekolah yang diisi di Pengaturan → Profil Sekolah sekarang hanya berlaku untuk akun Anda. Sebelumnya data ini tersimpan sebagai pengaturan bersama, sehingga isian seorang musyrif bisa menimpa tampilan musyrif lain.",
			},
			{
				kind: "Perbaikan",
				text: "Header laporan PDF memakai identitas sekolah milik akun yang mengekspor laporan.",
			},
			{
				kind: "Catatan",
				text: "Bila sebelumnya Anda sudah mengisi profil sekolah, isi ulang sekali di Pengaturan → Profil Sekolah karena data lama tersimpan sebagai pengaturan bersama.",
			},
		],
	},
];

export interface UnseenRelease {
	/** Id rilis terbaru; disimpan saat banner ditutup. */
	acknowledgeId: string;
	title: string;
	date: string;
	items: ReleaseItem[];
	/** Jumlah poin lain yang tidak ditampilkan agar banner tetap ringkas. */
	hiddenCount: number;
}

/**
 * Rilis yang terbit sebelum akun dibuat tidak relevan bagi pemilik akun itu
 * (mis. catatan migrasi data lama), jadi tidak perlu ditampilkan.
 */
export function releasesForAccount(
	releases: ReleaseNote[],
	accountCreatedAt: string | Date | undefined,
): ReleaseNote[] {
	const created = accountCreatedAt ? new Date(accountCreatedAt).getTime() : Number.NaN;
	if (Number.isNaN(created)) return releases;
	return releases.filter(
		(release) => created <= Date.parse(`${release.date}T23:59:59.999Z`),
	);
}

/**
 * Poin perubahan yang belum dilihat pengguna di browser ini.
 *
 * `lastSeenId` adalah id rilis terakhir yang sudah ditutup. Pengguna baru (belum
 * pernah menutup banner) hanya melihat rilis terbaru supaya banner tidak
 * membengkak dengan riwayat lama.
 */
export function selectUnseenRelease(
	releases: ReleaseNote[],
	lastSeenId: string | null,
	limit = 4,
): UnseenRelease | null {
	const newest = releases[0];
	if (!newest) return null;
	if (lastSeenId === newest.id) return null;

	const lastSeenIndex = lastSeenId
		? releases.findIndex((r) => r.id === lastSeenId)
		: -1;

	let unseen: ReleaseNote[];
	if (lastSeenIndex > 0) {
		// Semua rilis setelah rilis terakhir yang ditutup.
		unseen = releases.slice(0, lastSeenIndex);
	} else if (lastSeenIndex === 0) {
		return null;
	} else if (lastSeenId) {
		// Rilis yang diakui sudah tidak ada di daftar; tampilkan yang terbaru saja.
		unseen = releases.slice(0, 1);
	} else {
		unseen = releases.slice(0, 1);
	}

	const items = unseen.flatMap((release) => release.items);
	if (items.length === 0) return null;

	return {
		acknowledgeId: newest.id,
		title: newest.title,
		date: newest.date,
		items: items.slice(0, limit),
		hiddenCount: Math.max(0, items.length - limit),
	};
}

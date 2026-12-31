import {
	BookPlusIcon,
	Books01Icon,
	ChartIncreaseIcon,
	Home09Icon,
	Moon02Icon,
	Quran01Icon,
	RepeatIcon,
	Settings01Icon,
	StudentsIcon,
	Sun03Icon,
	UserCheck01Icon,
	UserShield01Icon,
} from "@hugeicons/core-free-icons";

/** One icon per part of the app, so menus and pages always match. */
export const APP_ICONS = {
	beranda: Home09Icon,
	ziyadah: BookPlusIcon,
	murajaah: RepeatIcon,
	presensi: UserCheck01Icon,
	laporan: ChartIncreaseIcon,
	kitab: Books01Icon,
	siswa: StudentsIcon,
	pengaturan: Settings01Icon,
	admin: UserShield01Icon,
	mushaf: Quran01Icon,
	temaTerang: Sun03Icon,
	temaGelap: Moon02Icon,
} as const;

-- Menambah dua kolom yang dibutuhkan versi baru Sijil Mutaba'ah:
--   siswa.juz_awal             juz yang sudah dihafal sebelum santri dicatat di Sijil
--   user_profile.last_seen_at  waktu terakhir pengguna aktif
--
-- Aman dijalankan berulang kali: kolom yang sudah ada dilewati.
-- Tidak ada data yang dihapus atau diubah.
--
-- Urutan: 1) cadangkan database, 2) jalankan file ini, 3) rilis kode baru.
--
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/tambah-kolom-produksi.sql

BEGIN;

-- Kalau tabel sedang dipakai proses lain, berhenti setelah 5 detik
-- supaya aplikasi tidak ikut tertahan. Cukup jalankan lagi nanti.
SET LOCAL lock_timeout = '5s';

ALTER TABLE siswa
	ADD COLUMN IF NOT EXISTS juz_awal integer[] NOT NULL DEFAULT '{}';

ALTER TABLE user_profile
	ADD COLUMN IF NOT EXISTS last_seen_at timestamp;

COMMIT;

-- Pemeriksaan (hanya membaca). Hasil yang benar adalah dua baris:
--   siswa         | juz_awal     | _int4     | NO  | '{}'::integer[]
--   user_profile  | last_seen_at | timestamp | YES | (kosong)
SELECT table_name, column_name, udt_name, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = current_schema()
	AND (table_name, column_name) IN (
		('siswa', 'juz_awal'),
		('user_profile', 'last_seen_at')
	)
ORDER BY table_name;

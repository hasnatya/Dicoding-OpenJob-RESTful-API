-- Jalankan dengan akun administrator PostgreSQL melalui psql/pgAdmin.
-- WAJIB UBAH password berikut dan samakan dengan PGPASSWORD pada .env.
-- Jika memakai akun/database yang sudah ada, sesuaikan atau lewati CREATE ROLE.
CREATE ROLE openjob WITH LOGIN PASSWORD 'GANTI_PASSWORD_POSTGRES_KAMU';
CREATE DATABASE openjob OWNER openjob;

-- Setelah database terbentuk, tabel dibuat oleh node-pg-migrate:
-- npm run migrate:up
-- Jangan membuat tabel yang sama secara manual sebelum menjalankan migrasi.

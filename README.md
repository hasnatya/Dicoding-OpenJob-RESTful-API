# Dicoding OpenJob RESTful API

**OpenJob RESTful API — Version 1 & Version 2**

Repository ini berisi pengembangan backend RESTful API untuk platform pencarian kerja bernama **OpenJob**. Project dikembangkan secara bertahap melalui dua versi sebagai bagian dari submission kelas Belajar Fundamental Back-End dengan JavaScript di Dicoding.

## 1. Situation

OpenJob merupakan layanan backend untuk mendukung platform pencarian kerja yang menghubungkan pencari kerja dengan perusahaan. API dirancang untuk mengelola berbagai kebutuhan seperti autentikasi pengguna, informasi lowongan pekerjaan, perusahaan, kategori pekerjaan, lamaran, dan bookmark.

Repository ini menggabungkan dua tahap pengembangan OpenJob, yaitu V1 sebagai implementasi dasar RESTful API dan V2 sebagai pengembangan dengan penambahan beberapa teknologi pendukung.

## 2. Task & Action

Pengembangan dilakukan melalui dua versi:

**Version 1 — Core RESTful API**

- Membangun RESTful API menggunakan Node.js dan Express.js.
- Menggunakan PostgreSQL sebagai database.
- Mengimplementasikan autentikasi dan otorisasi menggunakan JWT.
- Mengelola data pengguna, perusahaan, kategori, lowongan pekerjaan, lamaran, dan bookmark.
- Menerapkan pemisahan tanggung jawab melalui controllers, services, repositories, routes, dan middlewares.
- Menggunakan database migration untuk pengelolaan skema database.

**Version 2 — Advanced RESTful API**

- Mengembangkan fitur backend dari implementasi sebelumnya.
- Mengintegrasikan Redis untuk caching.
- Mengimplementasikan RabbitMQ sebagai message broker untuk pemrosesan asynchronous.
- Memisahkan proses API dan consumer ke dalam layanan berbeda.
- Menambahkan fitur pengelolaan dokumen dan upload file.
- Menggunakan Docker Compose untuk mendukung pengelolaan layanan pendukung.

## 3. Measurable Impact

Pengembangan OpenJob menghasilkan dua tahapan implementasi backend dengan cakupan yang semakin luas:

- **V1:** menyediakan fondasi RESTful API dengan autentikasi, otorisasi, dan pengelolaan data relasional.
- **V2:** memperluas kemampuan backend melalui caching, asynchronous processing, message broker, dan document storage.
- **Architecture:** menerapkan pemisahan komponen agar pengembangan dan pemeliharaan aplikasi lebih terstruktur.

Project ini menjadi sarana penerapan konsep backend development, database management, API design, dan integrasi layanan pendukung.

## 4. How to Run

### Requirements

- Node.js dan npm
- PostgreSQL
- Docker Desktop (khusus kebutuhan V2)
- Redis dan RabbitMQ (untuk kebutuhan V2, dapat dijalankan melalui Docker Compose)

### Version 1

Masuk ke direktori V1:

```bash
cd OpenJob_RESTful_API_V1
```

Install dependencies:

```bash
npm install
```

Sesuaikan konfigurasi environment dan database berdasarkan file konfigurasi project. Jalankan database migration sesuai script yang tersedia di `package.json`, kemudian jalankan server menggunakan script yang tersedia.

### Version 2

Masuk ke direktori API V2:

```bash
cd OpenJob_RESTful_API_V2/Submission/openjob_api
```

Install dependencies:

```bash
npm install
```

Jalankan layanan pendukung menggunakan Docker Compose:

```bash
docker compose up -d
```

Sesuaikan konfigurasi environment berdasarkan kebutuhan API dan database. Jalankan migration serta server API menggunakan script yang tersedia di `package.json`.

Untuk menjalankan consumer, buka terminal baru:

```bash
cd OpenJob_RESTful_API_V2/Submission/openjob_consumer
npm install
```

Sesuaikan konfigurasi consumer, kemudian jalankan menggunakan script yang tersedia di `package.json`.

**Note:** Konfigurasi environment, database, dan layanan pendukung harus disiapkan sebelum aplikasi dijalankan. Jangan mengunggah file `.env` atau kredensial ke repository.

---

**Tech Stack:** Node.js · Express.js · PostgreSQL · JWT · Redis · RabbitMQ · Docker

# Sistem Pengelolaan Donasi dan Laporan Keuangan NGO

Aplikasi web untuk mengelola program bantuan, donasi, laporan dampak, laporan keuangan, dashboard, dan data pengguna pada organisasi sosial atau NGO.

Sistem ini memiliki 3 role pengguna, yaitu Koordinator, Relawan, dan Donatur.

---

## Fitur Utama

* Login dan register pengguna.
* Hak akses berdasarkan role.
* CRUD program bantuan.
* Donasi program bantuan.
* Pengelolaan status donasi.
* Laporan dampak program.
* Laporan keuangan program.
* Dashboard ringkasan data dan grafik.
* Export data donasi ke CSV.
* Profile pengguna.
* Upload gambar program dan laporan.
* Testing backend.

---

## Role Pengguna

### Koordinator

* Mengelola program bantuan.
* Mengelola data donasi.
* Mengelola laporan dampak.
* Mengelola laporan keuangan.
* Mengelola data user.
* Melihat dashboard.
* Export CSV.

### Relawan

* Melihat program bantuan.
* Membuat dan mengelola laporan dampak sesuai aturan sistem.
* Melihat laporan keuangan.
* Mengelola profile.

### Donatur

* Melihat program bantuan.
* Melakukan donasi.
* Melihat riwayat donasi pribadi.
* Export riwayat donasi ke CSV.
* Mengelola profile.

---

## Teknologi

### Frontend

* HTML
* CSS
* JavaScript
* Chart.js
* Font Awesome

### Backend

* Node.js
* Express.js
* MySQL
* JWT
* Multer
* Zod
* Jest
* Supertest

---

## Struktur Folder

```text
SISTEM-DONASI/
├── backend/        # Source code backend Express.js
├── frontend/       # Source code frontend
├── database/       # File export database SQL
├── prompt/         # Dokumentasi screenshot prompt AI dalam PDF
└── README.md       # Dokumentasi singkat project
```

---

## Cara Menjalankan Project

### 1. Clone Repository

```bash
git clone https://github.com/username/nama-repository.git
cd vanessa-repository
```

### 2. Import Database

Buat database MySQL:

```sql
CREATE DATABASE db_uas;
```

Lalu import file:

```text
database/db_uas.sql
```

### 3. Jalankan Backend

Masuk ke folder backend:

```bash
cd backend
npm install
```

Buat file `.env` di dalam folder `backend`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_uas
JWT_SECRET=your_secret_key
FRONTEND_ORIGIN=http://localhost:5000
NODE_ENV=development
```

Jalankan server:

```bash
npm run dev
```

Akses aplikasi melalui browser:

```text
http://localhost:5000
```

---

## Testing

Untuk menjalankan testing backend:

```bash
cd backend
npm test
```

---

## Akun Login Contoh

### Koordinator

```text
Email    : vanessa@gmail.com
Password : Password123!
Role     : Koordinator
```

### Relawan

```text
Email    : zevan@gmail.com
Password : Password123!
Role     : Relawan
```

### Donatur

```text
Email    : rafael@gmail.com
Password : Password123!
Role     : Donatur
```

---

## Dokumentasi Prompt AI

Dokumentasi penggunaan AI disimpan pada folder:

```text
prompt/
```

File berisi screenshot prompt AI dalam format PDF.

---

## Catatan

Repository ini berisi project web lengkap, yaitu frontend, backend, export database SQL, dokumentasi singkat, dan folder prompt AI.

Repository GitHub wajib diset public agar dapat diakses oleh dosen penguji.

---

## Pembuat

```text
Nama  : Mae Vanessa
NIM   : 243026010
Kelas : P1
Prodi : S1 Sistem Informasi
```

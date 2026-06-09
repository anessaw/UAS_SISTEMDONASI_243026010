-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 05 Jun 2026 pada 12.49
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

CREATE DATABASE IF NOT EXISTS db_uas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_uas;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_uas`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `donations`
--

CREATE TABLE `donations` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `status` enum('pending','success','gagal') NOT NULL DEFAULT 'pending',
  `transaction_code` varchar(100) NOT NULL,
  `donated_at` datetime NOT NULL DEFAULT current_timestamp(),
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `donations`
--

INSERT INTO `donations` (`id`, `user_id`, `program_id`, `amount`, `payment_method`, `status`, `transaction_code`, `donated_at`, `created_at`) VALUES
(18, 14, 1, 1000000.00, 'Transfer Bank', 'gagal', 'TRX-20260512150204-9WDN4', '2026-05-12 22:02:04', '2026-05-12 22:02:04'),
(19, 14, 1, 79650000.00, 'Transfer Bank', 'success', 'TRX-20260513012325-5BGYW', '2026-05-13 08:23:25', '2026-05-13 08:23:25'),
(22, 16, 11, 500000.00, 'Transfer Bank', 'success', 'TRX-20260520014342-JPWNE', '2026-05-20 08:43:42', '2026-05-20 08:43:42'),
(23, 16, 3, 100000.00, 'Transfer Bank', 'success', 'TRX-20260520014355-C7LVN', '2026-05-20 08:43:55', '2026-05-20 08:43:55'),
(24, 16, 3, 150000.00, 'OVO', 'success', 'TRX-20260520014717-IUVTM', '2026-05-20 08:47:17', '2026-05-20 08:47:17'),
(25, 16, 1, 150000.00, 'Transfer Bank', 'success', 'TRX-20260520015337-0EZH2', '2026-05-20 08:53:37', '2026-05-20 08:53:37'),
(26, 17, 1, 250000.00, 'QRIS', 'success', 'TRX-20260520015551-WPZD6', '2026-05-20 08:55:51', '2026-05-20 08:55:51'),
(27, 16, 11, 100000.00, 'OVO', 'success', 'TRX-20260601150839-HI3KF', '2026-06-01 22:08:39', '2026-06-01 22:08:39'),
(28, 16, 3, 500000.00, 'Transfer Bank', 'success', 'TRX-20260601150854-MQIN9', '2026-06-01 22:08:54', '2026-06-01 22:08:54'),
(29, 17, 11, 1525000.00, 'GoPay', 'success', 'TRX-20260601152111-VDYPA', '2026-06-01 22:21:11', '2026-06-01 22:21:11'),
(30, 17, 3, 1000000.00, 'Transfer Bank', 'success', 'TRX-20260601153353-A2XOY', '2026-06-01 22:33:53', '2026-06-01 22:33:53'),
(31, 16, 11, 100000.00, 'GoPay', 'pending', 'TRX-20260604151431-VRLRB', '2026-06-04 22:14:31', '2026-06-04 22:14:31'),
(32, 16, 3, 200000.00, 'Transfer Bank', 'success', 'TRX-20260604151445-KKVGR', '2026-06-04 22:14:45', '2026-06-04 22:14:45');

-- --------------------------------------------------------

--
-- Struktur dari tabel `financial_reports`
--

CREATE TABLE `financial_reports` (
  `id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `total_income` decimal(15,2) NOT NULL DEFAULT 0.00,
  `total_expense` decimal(15,2) NOT NULL DEFAULT 0.00,
  `report_date` date NOT NULL,
  `description` text DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `financial_reports`
--

INSERT INTO `financial_reports` (`id`, `program_id`, `total_income`, `total_expense`, `report_date`, `description`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 1, 80050000.00, 45500000.00, '2025-05-29', 'Pembelian perlengkapan sekolah, dan operasional kelas.', 1, '2026-05-05 00:31:39', '2026-06-01 02:02:23'),
(3, 3, 1750000.00, 200000.00, '2025-05-30', 'Pembelian obat, dan alat kesehatan.', 1, '2026-05-05 00:31:39', '2026-06-04 19:25:23');

-- --------------------------------------------------------

--
-- Struktur dari tabel `programs`
--

CREATE TABLE `programs` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `target_amount` decimal(15,2) NOT NULL,
  `collected_amount` decimal(15,2) NOT NULL DEFAULT 0.00,
  `location` varchar(150) DEFAULT NULL,
  `photo_url` varchar(255) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `programs`
--

INSERT INTO `programs` (`id`, `name`, `description`, `target_amount`, `collected_amount`, `location`, `photo_url`, `start_date`, `end_date`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Bantuan Pendidikan', 'Dukungan biaya sekolah, perlengkapan belajar, dan kelas pendampingan untuk anak-anak dari keluarga prasejahtera.', 80000000.00, 80000000.00, 'Banyumas', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80', '2024-12-27', '2026-08-29', 1, '2026-05-05 00:31:39', '2026-05-31 22:37:23'),
(2, 'Bantuan Sembako', 'Distribusi paket pangan pokok bulanan untuk keluarga rentan dan warga terdampak bencana.', 100000000.00, 0.00, 'Purwokerto', 'https://images.unsplash.com/photo-1593113630400-ea4288922497?auto=format&fit=crop&w=1200&q=80', '2025-01-15', '2025-12-31', 1, '2026-05-05 00:31:39', '2026-05-20 08:18:57'),
(3, 'Bantuan Kesehatan', 'Layanan pemeriksaan kesehatan gratis, obat dasar, dan edukasi hidup sehat di desa terpencil.', 75000000.00, 1950000.00, 'Cilacap', 'https://images.unsplash.com/photo-1576765608622-067973a79f53?auto=format&fit=crop&w=1200&q=80', '2025-01-31', '2026-11-29', 1, '2026-05-05 00:31:39', '2026-06-04 22:19:33'),
(4, 'Akses Air Bersih', 'Pembuatan titik air bersih, edukasi sanitasi, dan perbaikan fasilitas umum untuk desa rawan kekeringan.', 50000000.00, 0.00, 'Kebumen', 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=1200&q=80', '2025-03-01', '2025-10-30', 1, '2026-05-05 00:31:39', '2026-05-20 08:18:57'),
(5, 'Bantuan Pemberdayaan', 'Pelatihan keterampilan, modal alat kerja, dan pendampingan ekonomi keluarga produktif.', 90000000.00, 0.00, 'Purbalingga', 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80', '2025-04-01', '2025-12-15', 1, '2026-05-05 00:31:39', '2026-05-11 20:37:06'),
(11, 'Bantuan Korban Gempa Bumi', 'Gempa Cianjur menyebabkan 334 korban jiwa dan delapan lainnya masih dinyatakan hilang. Selain itu terdapat 41.166 kepala keluarga atau 114.683 jiwa masih mengungsi di 494 titik lokasi pengungsian.', 80000000.00, 2125000.00, 'Cianjur', '/uploads/programs/1779237037370-gempa-cianjur.jpg', '2026-05-19', '2026-06-20', 1, '2026-05-20 07:30:37', '2026-06-01 23:48:59');

-- --------------------------------------------------------

--
-- Struktur dari tabel `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `activity_date` date NOT NULL,
  `photo_url` varchar(255) DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `reports`
--

INSERT INTO `reports` (`id`, `program_id`, `title`, `description`, `activity_date`, `photo_url`, `created_by`, `created_at`, `updated_at`) VALUES
(2, 1, 'Kelas Belajar Anak-Anak', 'Kegiatan belajar dan bermain bersama anak-anak di Rumah Pintar diikuti dengan antusias.', '2025-01-05', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80', 2, '2026-05-05 00:31:39', '2026-06-03 12:36:21'),
(3, 3, 'Pemeriksaan Kesehatan Gratis', 'Layanan cek kesehatan gratis membantu warga memperoleh pemeriksaan awal dan obat dasar.', '2026-08-29', 'https://images.unsplash.com/photo-1576765608622-067973a79f53?auto=format&fit=crop&w=1200&q=80', 2, '2026-05-05 00:31:39', '2026-06-01 00:09:39');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('Koordinator','Relawan','Donatur') NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `phone`, `address`, `created_at`, `updated_at`) VALUES
(1, 'Vanessa', 'vanessa@gmail.com', '$2a$10$AflMymDDeXES5h3Qtwf0Y.bCFuka9sQivn0Q187qwY31qypEvWONe', 'Koordinator', '0812-1111-2222', 'Colomadu', '2026-05-05 00:31:39', '2026-06-04 22:33:11'),
(2, 'Zevan', 'zevan@gmail.com', '$2a$10$AflMymDDeXES5h3Qtwf0Y.bCFuka9sQivn0Q187qwY31qypEvWONe', 'Relawan', '0812-3333-4444', 'Banyumas', '2026-05-05 00:31:39', '2026-06-01 22:17:31'),
(8, 'Zelig', 'zelig@gmail.com', '$2a$10$ET1YwaHhz4gPx0r0SMZvxeFW.YbSFLJHPpr0nTo5wXHcZNzipMS5S', 'Koordinator', '0811234567', 'Gremet', '2026-05-11 20:16:24', '2026-06-01 22:17:16'),
(13, 'Elsa', 'elsa@gmail.com', '$2a$10$JCsHLC0z0Cl2amYVGq8pVuYPSjgDaEtHlUtG1NNl0e5TtVmMjEdCy', 'Relawan', '0812-5555-6666', 'Belgia', '2026-05-11 22:02:17', '2026-06-01 22:07:37'),
(14, 'Elca', 'elsaa@gmail.com', '$2a$10$tm3qX3sZx8U15tHkfSLaxOI4f7RPEVXHNAfFsUonNkR6tyhtfpG8e', 'Donatur', '0812-5555-6666', 'Gremet wlee', '2026-05-12 20:43:28', '2026-06-01 22:17:37'),
(15, 'Nes', 'nes@gmail.com', '$2a$10$KA2TWM.2Ck19Aofqsml4Qugk9o1pviY7vDoU3DSCMDSD1CnlBTePm', 'Relawan', '0812-5555-6666', 'Edinburgh', '2026-05-12 22:31:23', '2026-06-01 22:17:22'),
(16, 'Rafael', 'rafael@gmail.com', '$2a$10$cO.5VsBwIlTAzy0ug2ohae3DaC5j1fqScTB2cAOGqMGYRH.ANjgTK', 'Donatur', '085722890326', 'Gremet', '2026-05-20 08:42:59', '2026-06-01 22:09:13'),
(17, 'Nessa', 'nessa@gmail.com', '$2a$10$8LmqvQeQdHibSt5hVLmoUOh1VmZ8FZud1n4rRm8jjCX838EyYQ9eS', 'Donatur', '08123456789', 'Edinburgh', '2026-05-20 08:54:50', '2026-05-20 08:54:50');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `donations`
--
ALTER TABLE `donations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `transaction_code` (`transaction_code`),
  ADD KEY `idx_donations_user` (`user_id`),
  ADD KEY `idx_donations_program` (`program_id`),
  ADD KEY `idx_donations_status` (`status`),
  ADD KEY `idx_donations_donated_at` (`donated_at`),
  ADD KEY `idx_donations_search` (`transaction_code`);

--
-- Indeks untuk tabel `financial_reports`
--
ALTER TABLE `financial_reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_financial_program` (`program_id`),
  ADD KEY `idx_financial_date` (`report_date`),
  ADD KEY `idx_financial_created_by` (`created_by`);

--
-- Indeks untuk tabel `programs`
--
ALTER TABLE `programs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_programs_name` (`name`),
  ADD KEY `idx_programs_period` (`start_date`,`end_date`),
  ADD KEY `idx_programs_created_by` (`created_by`);

--
-- Indeks untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_reports_program` (`program_id`),
  ADD KEY `idx_reports_created_by` (`created_by`),
  ADD KEY `idx_reports_title` (`title`),
  ADD KEY `idx_reports_activity_date` (`activity_date`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_email` (`email`),
  ADD KEY `idx_users_role` (`role`),
  ADD KEY `idx_users_name` (`name`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `donations`
--
ALTER TABLE `donations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT untuk tabel `financial_reports`
--
ALTER TABLE `financial_reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `programs`
--
ALTER TABLE `programs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `donations`
--
ALTER TABLE `donations`
  ADD CONSTRAINT `fk_donations_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_donations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `financial_reports`
--
ALTER TABLE `financial_reports`
  ADD CONSTRAINT `fk_financial_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_financial_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `programs`
--
ALTER TABLE `programs`
  ADD CONSTRAINT `fk_programs_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `fk_reports_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reports_program` FOREIGN KEY (`program_id`) REFERENCES `programs` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

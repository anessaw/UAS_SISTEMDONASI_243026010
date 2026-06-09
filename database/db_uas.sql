-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 09 Jun 2026 pada 21.07
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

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
(22, 16, 11, 500000.00, 'Transfer Bank', 'success', 'TRX-20260520014342-JPWNE', '2026-05-20 08:43:42', '2026-05-20 08:43:42'),
(27, 16, 11, 100000.00, 'OVO', 'success', 'TRX-20260601150839-HI3KF', '2026-06-01 22:08:39', '2026-06-01 22:08:39'),
(29, 17, 11, 1525000.00, 'GoPay', 'success', 'TRX-20260601152111-VDYPA', '2026-06-01 22:21:11', '2026-06-01 22:21:11'),
(31, 16, 11, 100000.00, 'GoPay', 'success', 'TRX-20260604151431-VRLRB', '2026-06-04 22:14:31', '2026-06-04 22:14:31'),
(33, 20, 13, 200000.00, 'OVO', 'success', 'TRX-20260609082640-WUCU6', '2026-06-09 15:26:40', '2026-06-09 15:26:40'),
(34, 20, 12, 50000.00, 'Transfer Bank', 'success', 'TRX-20260609082652-55QYF', '2026-06-09 15:26:52', '2026-06-09 15:26:52'),
(35, 20, 11, 300000.00, 'Transfer Bank', 'success', 'TRX-20260609082703-2XBXQ', '2026-06-09 15:27:03', '2026-06-09 15:27:03'),
(36, 22, 11, 500000.00, 'Transfer Bank', 'success', 'TRX-20260609082800-W5BDU', '2026-06-09 15:28:00', '2026-06-09 15:28:00'),
(37, 22, 13, 50000.00, 'Transfer Bank', 'success', 'TRX-20260609082811-477I7', '2026-06-09 15:28:11', '2026-06-09 15:28:11'),
(38, 17, 11, 700000.00, 'DANA', 'success', 'TRX-20260609082854-MVL34', '2026-06-09 15:28:54', '2026-06-09 15:28:54'),
(39, 17, 13, 100000.00, 'Transfer Bank', 'success', 'TRX-20260609082905-K4RL8', '2026-06-09 15:29:05', '2026-06-09 15:29:05'),
(40, 16, 11, 1700000.00, 'Transfer Bank', 'success', 'TRX-20260609083011-2T9K2', '2026-06-09 15:30:11', '2026-06-09 15:30:11'),
(41, 16, 12, 500000.00, 'Transfer Bank', 'success', 'TRX-20260609083022-XRGZK', '2026-06-09 15:30:22', '2026-06-09 15:30:22'),
(42, 23, 11, 1000000.00, 'Transfer Bank', 'success', 'TRX-20260609083306-OUHGY', '2026-06-09 15:33:06', '2026-06-09 15:33:06'),
(43, 23, 13, 50000.00, 'Transfer Bank', 'success', 'TRX-20260609083317-0C6UG', '2026-06-09 15:33:17', '2026-06-09 15:33:17'),
(44, 14, 11, 3575000.00, 'Transfer Bank', 'success', 'TRX-20260609083722-O7V4U', '2026-06-09 15:37:22', '2026-06-09 15:37:22'),
(45, 14, 13, 1500000.00, 'Transfer Bank', 'success', 'TRX-20260609083740-W1UXO', '2026-06-09 15:37:40', '2026-06-09 15:37:40'),
(46, 14, 12, 1000000.00, 'Transfer Bank', 'success', 'TRX-20260609083748-QMY9I', '2026-06-09 15:37:48', '2026-06-09 15:37:48'),
(47, 24, 11, 20000000.00, 'Transfer Bank', 'success', 'TRX-20260609084009-H2B46', '2026-06-09 15:40:09', '2026-06-09 15:40:09'),
(48, 24, 13, 2000000.00, 'Transfer Bank', 'success', 'TRX-20260609084029-9DIYO', '2026-06-09 15:40:29', '2026-06-09 15:40:29'),
(49, 24, 12, 7000000.00, 'Transfer Bank', 'success', 'TRX-20260609084037-986EN', '2026-06-09 15:40:37', '2026-06-09 15:40:37'),
(50, 22, 11, 20000000.00, 'Transfer Bank', 'success', 'TRX-20260609090530-RFPYJ', '2026-06-09 16:05:30', '2026-06-09 16:05:30'),
(51, 22, 11, 50000.00, 'Transfer Bank', 'success', 'TRX-20260609090544-2Y0RO', '2026-06-09 16:05:44', '2026-06-09 16:05:44'),
(52, 22, 11, 100000.00, 'Transfer Bank', 'success', 'TRX-20260609090551-X5FRX', '2026-06-09 16:05:51', '2026-06-09 16:05:51'),
(53, 22, 14, 500000.00, 'DANA', 'success', 'TRX-20260609090703-5K87U', '2026-06-09 16:07:03', '2026-06-09 16:07:03'),
(54, 22, 13, 150000.00, 'Transfer Bank', 'success', 'TRX-20260609090712-VN342', '2026-06-09 16:07:12', '2026-06-09 16:07:12'),
(55, 17, 14, 1000000.00, 'Transfer Bank', 'success', 'TRX-20260609095448-54UPK', '2026-06-09 16:54:48', '2026-06-09 16:54:48'),
(56, 17, 13, 100000.00, 'Transfer Bank', 'success', 'TRX-20260609095457-VGJ19', '2026-06-09 16:54:57', '2026-06-09 16:54:57'),
(57, 24, 14, 50000.00, 'Transfer Bank', 'success', 'TRX-20260609133108-6KNWK', '2026-06-09 20:31:08', '2026-06-09 20:31:08'),
(58, 26, 14, 1000000.00, 'Transfer Bank', 'success', 'TRX-20260609171116-ZU53S', '2026-06-10 00:11:16', '2026-06-10 00:11:16');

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
(7, 13, 4050000.00, 3500000.00, '2026-08-23', 'Pembelian perlengkapan belajar, alat tulis, buku, dan kebutuhan pendukung kegiatan pendampingan belajar bagi anak-anak.', 1, '2026-06-09 16:43:52', '2026-06-09 16:47:00'),
(8, 12, 8550000.00, 7200000.00, '2026-08-02', 'Pembuatan titik air bersih, pembelian perlengkapan sanitasi, serta edukasi kebersihan bagi masyarakat di wilayah rawan kekeringan.', 1, '2026-06-09 16:46:39', '2026-06-09 16:46:39'),
(9, 11, 50150000.00, 42500000.00, '2026-07-20', 'Penyaluran bantuan darurat kepada korban gempa bumi, seperti makanan siap konsumsi, air bersih, obat-obatan, pakaian layak pakai, dan kebutuhan dasar selama masa pemulihan.', 1, '2026-06-09 16:48:17', '2026-06-09 16:48:17'),
(11, 14, 2550000.00, 1200000.00, '2026-03-11', 'Pembelian paket sembako awal berupa beras, minyak goreng, gula, dan kebutuhan pokok lainnya bagi keluarga rentan', 1, '2026-06-10 00:26:07', '2026-06-10 00:26:07');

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
(11, 'Bantuan Korban Gempa Bumi', 'Gempa Cianjur menyebabkan 334 korban jiwa dan delapan lainnya masih dinyatakan hilang. Selain itu terdapat 41.166 kepala keluarga atau 114.683 jiwa masih mengungsi di 494 titik lokasi pengungsian.', 50000000.00, 50000000.00, 'Cianjur', '/uploads/programs/1779237037370-gempa-cianjur.jpg', '2026-03-19', '2026-07-20', 1, '2026-05-20 07:30:37', '2026-06-09 16:09:41'),
(12, 'Bantuan Akses Air Bersih', 'Pembuatan titik air bersih, edukasi sanitasi, dan perbaikan fasilitas umum untuk desa rawan kekeringan.', 75000000.00, 8550000.00, 'Irian Jaya', '/uploads/programs/1780992925449-c289f7834b4ae03317e371db7b5e7028.jpg', '2026-02-01', '2026-06-02', 8, '2026-06-09 15:07:33', '2026-06-09 16:14:20'),
(13, 'Bantuan Pendidikan Anak', 'Dukungan biaya sekolah, perlengkapan belajar, dan kelas pendampingan untuk anak-anak dari keluarga prasejahtera.', 100000000.00, 4150000.00, 'Banyumas', '/uploads/programs/1780993305065-f30e2db76089c4b67f0cfa8692990604.jpg', '2026-04-22', '2026-09-23', 8, '2026-06-09 15:21:45', '2026-06-09 20:31:48'),
(14, 'Bantuan Sembako', 'Distribusi paket pangan pokok bulanan untuk keluarga rentan dan warga terdampak bencana.', 25000000.00, 2550000.00, 'Bogor', '/uploads/programs/1780993503702-f8c9917b915a10cc6fb09927741d7d8b.jpg', '2026-01-15', '2026-05-16', 8, '2026-06-09 15:25:03', '2026-06-10 00:49:33'),
(15, 'Bantuan Darurat Korban Banjir', 'Program ini dibuat untuk membantu masyarakat yang terdampak bencana banjir melalui penyediaan makanan siap saji, air bersih, pakaian layak pakai, selimut, obat-obatan, dan kebutuhan darurat lainnya. Bantuan ini diharapkan dapat membantu warga memenuhi kebutuhan dasar selama masa pemulihan pascabencana.', 100000000.00, 0.00, 'Sulawesi Selatan', '/uploads/programs/1780995620444-flooding-in-sulawesi-after-heavy-rains-bmkg-predicts-bad-weather-for-next-few-days.jpg', '2026-01-15', '2026-03-15', 1, '2026-06-09 15:58:38', '2026-06-09 16:01:02'),
(16, 'Banjir Semarang', 'Semarang banjir besar menewaskan 2 orang', 50000000.00, 0.00, 'Semarang', '/uploads/programs/1781025762635-af4321841ec8c5e5297ae54e4263c58c.jpg', '2026-06-11', '2026-09-12', 1, '2026-06-10 00:22:42', '2026-06-10 00:22:42');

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
(8, 11, 'Penyaluran Bantuan Darurat untuk Korban Gempa Bumi', 'Dengan tercapainya target donasi, program ini dapat membantu meringankan beban korban bencana.', '2026-07-20', '/uploads/programs/1780996762136-unduhan-6.jpg', 2, '2026-06-09 16:19:22', '2026-06-10 00:48:27'),
(9, 12, 'Penyediaan Akses Air Bersih bagi Warga Rawan Kekeringan', 'Program ini memberikan dampak positif karena membantu masyarakat memperoleh akses air yang lebih layak.', '2026-08-02', '/uploads/programs/1780996900731-4ef86c3ff8d984b02c0816fd8b4982cd.jpg', 2, '2026-06-09 16:21:40', '2026-06-10 00:47:41'),
(10, 14, 'Distribusi Paket Sembako untuk Keluarga Rentan', 'Kegiatan ini diharapkan dapat meringankan beban ekonomi warga dan membantu mereka memenuhi kebutuhan harian.', '2026-06-16', '/uploads/programs/1780997150177-uin-ar-raniry-salurkan-bantuan-sembako-untuk-warga-terdampak-banjir-di-aceh.jpg', 13, '2026-06-09 16:25:50', '2026-06-10 00:50:06');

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
(8, 'Zelig', 'zelig@gmail.com', '$2a$10$Xj1nzZftuAi9oIUUQNiYFuAxcfiggQN2MU0biDwKXsd9hGdGN9xPi', 'Koordinator', '0811234567', 'Gremet', '2026-05-11 20:16:24', '2026-06-09 15:01:54'),
(13, 'Elsa', 'elsa@gmail.com', '$2a$10$JCsHLC0z0Cl2amYVGq8pVuYPSjgDaEtHlUtG1NNl0e5TtVmMjEdCy', 'Relawan', '0812-5555-6666', 'Belgia', '2026-05-11 22:02:17', '2026-06-01 22:07:37'),
(14, 'Elca', 'elca@gmail.com', '$2a$10$ygHOXZCicK8my5QArDQZGuwjX3kzU6/Fj3WIlebGRN.UYRkSQs.Ly', 'Donatur', '0812-5555-6666', 'Gremet wlee', '2026-05-12 20:43:28', '2026-06-09 15:36:38'),
(15, 'Nes', 'nes@gmail.com', '$2a$10$KA2TWM.2Ck19Aofqsml4Qugk9o1pviY7vDoU3DSCMDSD1CnlBTePm', 'Relawan', '0812-5555-6666', 'Edinburgh', '2026-05-12 22:31:23', '2026-06-01 22:17:22'),
(16, 'Raphael', 'raphael@gmail.com', '$2a$10$cO.5VsBwIlTAzy0ug2ohae3DaC5j1fqScTB2cAOGqMGYRH.ANjgTK', 'Donatur', '085722890326', 'Gremet', '2026-05-20 08:42:59', '2026-06-09 23:27:11'),
(17, 'Nessa', 'nessa@gmail.com', '$2a$10$8LmqvQeQdHibSt5hVLmoUOh1VmZ8FZud1n4rRm8jjCX838EyYQ9eS', 'Donatur', '08123456789', 'Edinburgh', '2026-05-20 08:54:50', '2026-05-20 08:54:50'),
(20, 'Cacaw', 'caw@gmail.com', '$2a$10$WQwn0h6x1ATRG09Lz.R9meH8mUgG9mqOtZVRDA4O4DhLOucVrjZPm', 'Donatur', '0811223336', 'Edinburgh', '2026-06-09 14:27:50', '2026-06-09 14:37:49'),
(22, 'Zelessa', 'zelessa@gmail.com', '$2a$10$u4m68.JnrHaq1uA6OkNoCu5j3SXMOM8XsP1yR5pvI.W/zobdPwa6K', 'Donatur', '11112220987', 'Belanda', '2026-06-09 14:39:44', '2026-06-09 14:40:07'),
(23, 'Mae', 'mae@gmail.com', '$2a$10$xUslKKoNC/gipnwUXPLe/OKtwOuh3rskActl68uvUEZZTF/hgPwHa', 'Donatur', '081456789', 'Semarang', '2026-06-09 15:31:44', '2026-06-09 15:31:44'),
(24, 'Rahmanda', 'manda@gmail.com', '$2a$10$2zcNkCspDTJ9EhQhPLumc.x0sl60i1Vk10XHhAAl.V5d7akHEPtIm', 'Donatur', '0815678523', 'Banyuanyar', '2026-06-09 15:39:00', '2026-06-09 15:39:00'),
(26, 'Rafaell', 'rafael@gmail.com', '$2a$10$cfIKOoi9SDJskPCm1G04y.xkYmKO/qJWJQtCoyWSCB6Ya4cjk57aq', 'Donatur', '08123456789', 'Edinburgh', '2026-06-10 00:10:09', '2026-06-10 00:13:18');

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
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=59;

--
-- AUTO_INCREMENT untuk tabel `financial_reports`
--
ALTER TABLE `financial_reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `programs`
--
ALTER TABLE `programs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT untuk tabel `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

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

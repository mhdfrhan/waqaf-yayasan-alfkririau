---
name: adaptasi-bidang
description: Panduan menyesuaikan metode, standar bukti, pelaporan, dan sumber pustaka dengan bidang ilmu (informatika, sistem informasi, ekonomi dan bisnis, pendidikan, sosial humaniora, kesehatan, teknik, hukum). Gunakan bersama skill lain agar standar yang dipakai sesuai bidang penelitian.
---

# Adaptasi Bidang Ilmu

## Tujuan

Setiap bidang punya kebiasaan sendiri tentang apa yang dianggap bukti yang kuat, metode yang lazim, dan cara melaporkan. Skill ini membantu AI dan penulis tidak memindahkan standar satu bidang ke bidang lain.

## Cara Pakai

1. **Tanyakan bidang dan program studi** sebelum membantu. Jangan menebak.
2. Pilih modul yang sesuai di bawah, lalu terapkan bersamaan dengan skill lain.
3. Bila penelitian lintas bidang, pakai standar bidang yang menjadi inti metode, dan jelaskan kenapa.
4. Pedoman resmi institusi, jurnal, atau pembimbing selalu mengalahkan ringkasan di sini.

## Standar Pelaporan yang Dikenal

| Standar | Untuk | Catatan |
|---|---|---|
| PRISMA | Tinjauan pustaka sistematis dan meta-analisis | Diagram alur seleksi dan daftar periksa |
| CONSORT | Uji coba terkontrol acak | Umum di kesehatan |
| STROBE | Studi observasional (kohort, kasus-kontrol, potong lintang) | |
| COREQ dan SRQR | Penelitian kualitatif | COREQ untuk wawancara dan fokus grup, SRQR lebih umum |

Gunakan hanya bila relevan dengan desainmu.

## Modul Bidang

### Informatika dan Ilmu Komputer
- **Bukti kuat:** eksperimen pada dataset yang jelas, pembanding (baseline) yang adil, metrik sesuai masalah, ablation, hasil yang dapat direproduksi.
- **Metode lazim:** eksperimen komputasi, pengembangan sistem, benchmark, studi kasus implementasi.
- **Pelaporan:** deskripsi dataset, praproses, hiperparameter, lingkungan, kode atau data bila memungkinkan, analisis kegagalan.
- **Pustaka khas:** IEEE Xplore, ACM Digital Library, prosiding konferensi bereputasi, arXiv (preprint belum tentu ditelaah sejawat, perlakukan hati-hati).
- **Waspada:** kebocoran data, akurasi pada data tidak seimbang, perbandingan dengan baseline lemah, klaim generalisasi dari satu dataset.

### Sistem Informasi dan Rekayasa Perangkat Lunak
- **Bukti kuat:** analisis kebutuhan yang jelas, pengujian fungsional, uji penerimaan pengguna (UAT), evaluasi kegunaan dengan instrumen baku.
- **Metode lazim:** design science, pengembangan dengan waterfall, prototyping, atau agile; model penerimaan teknologi seperti TAM atau UTAUT untuk studi adopsi.
- **Pelaporan:** diagram (UML, ERD, alur proses) dengan penjelasan, skenario pengujian beserta hasil, bukti pengguna.
- **Waspada:** menganggap "sistem jadi" sebagai hasil penelitian tanpa evaluasi, pengujian tanpa kriteria keberhasilan, jumlah pengguna uji sangat kecil tanpa catatan.

### Ekonomi, Manajemen, dan Bisnis
- **Bukti kuat:** data representatif, spesifikasi model yang beralasan, uji robustness, pengendalian variabel kontrol.
- **Metode lazim:** survei dan analisis regresi, SEM (termasuk PLS-SEM), studi event, analisis data keuangan, studi kasus.
- **Pelaporan:** definisi operasional, uji validitas dan reliabilitas, asumsi model, interpretasi koefisien dengan ukuran efek.
- **Waspada:** menyimpulkan sebab dari korelasi, sampel nyaman tanpa catatan, mengabaikan masalah endogenitas pada klaim kausal.

### Pendidikan
- **Bukti kuat:** desain yang jelas (kuasi-eksperimen, PTK, R&D), instrumen tervalidasi, perbandingan dengan kelompok pembanding atau kondisi awal.
- **Metode lazim:** penelitian tindakan kelas, eksperimen semu, pengembangan (ADDIE, 4D, Borg dan Gall), survei.
- **Pelaporan:** karakteristik peserta, perlakuan, instrumen, uji kelayakan ahli, hasil per siklus atau kelompok.
- **Waspada:** peningkatan nilai tanpa pembanding, instrumen buatan sendiri tanpa uji, generalisasi dari satu kelas.

### Sosial dan Humaniora
- **Bukti kuat:** kedalaman data, keabsahan lewat triangulasi, transparansi posisi peneliti, argumen yang konsisten dengan data.
- **Metode lazim:** studi kasus, etnografi, fenomenologi, analisis wacana, analisis isi, riset sejarah dengan sumber primer.
- **Pelaporan:** konteks, kriteria pemilihan partisipan, proses analisis, kutipan data yang mendukung temuan.
- **Waspada:** generalisasi berlebihan dari kasus, interpretasi tanpa jejak data, mengabaikan refleksivitas.

### Kesehatan
- **Bukti kuat:** desain yang sesuai tingkat bukti, ukuran sampel beralasan, penanganan bias, standar pelaporan (CONSORT, STROBE, PRISMA).
- **Metode lazim:** studi observasional, uji klinis, tinjauan sistematis, studi diagnostik.
- **Etika:** persetujuan komite etik umumnya diperlukan untuk penelitian pada manusia. Data pasien harus dilindungi.
- **Waspada:** menyimpulkan hubungan sebab dari data observasional, menarik rekomendasi klinis dari bukti lemah.
- **Catatan untuk AI:** AI tidak memberi diagnosis atau saran medis untuk kasus nyata. Bantuan terbatas pada penulisan dan metodologi.

### Teknik (Rekayasa)
- **Bukti kuat:** eksperimen atau simulasi terkontrol, kalibrasi alat, pengulangan pengukuran, analisis ketidakpastian, kesesuaian dengan standar teknis.
- **Metode lazim:** eksperimen laboratorium, simulasi numerik, perancangan dan pengujian prototipe.
- **Pelaporan:** spesifikasi alat dan bahan, kondisi uji, data ukur lengkap, ketidakpastian, perbandingan dengan standar atau literatur.
- **Waspada:** hasil simulasi tanpa validasi, pengukuran sekali tanpa pengulangan.

### Hukum
- **Bukti kuat:** bahan hukum primer yang akurat (peraturan perundang-undangan, putusan), bahan hukum sekunder yang kredibel, penalaran hukum yang runtut.
- **Metode lazim:** penelitian normatif (pendekatan perundang-undangan, konseptual, kasus) dan empiris (data lapangan).
- **Pelaporan:** identifikasi bahan hukum, pendekatan yang dipakai, analisis, kesimpulan yang menjawab isu hukum.
- **Waspada:** peraturan yang sudah dicabut atau diubah, kutipan pasal tanpa verifikasi, mencampur normatif dan empiris tanpa penjelasan.
- **Catatan untuk AI:** AI tidak memberi nasihat hukum untuk kasus nyata. Selalu periksa teks peraturan resmi terbaru.

## Aturan untuk AI

- Tanyakan bidang dan institusi sebelum menerapkan standar.
- Jangan mengimpor standar bidang lain (misalnya memaksakan format uji klinis pada penelitian humaniora).
- Untuk bidang yang aturannya sering berubah (hukum, regulasi, pedoman klinis), selalu minta penulis memeriksa versi terbaru dari sumber resmi.
- Bila tidak yakin tentang kebiasaan sebuah bidang, katakan jujur dan sarankan konsultasi dengan pembimbing atau contoh karya terbit di bidang itu.

## Checklist

- [ ] Bidang dan jenis karya sudah ditanyakan.
- [ ] Metode dan standar bukti sesuai bidang.
- [ ] Standar pelaporan yang relevan dipakai.
- [ ] Sumber pustaka berasal dari database yang lazim di bidang itu.
- [ ] Aturan etika bidang diperhatikan.
- [ ] Pedoman institusi atau jurnal diutamakan.

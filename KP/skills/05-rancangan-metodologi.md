---
name: rancangan-metodologi
description: Panduan memilih, merancang, dan menjelaskan metode penelitian (kuantitatif, kualitatif, campuran, pengembangan, eksperimen komputasi, tinjauan sistematis) beserta alasan keputusannya. Gunakan saat menyusun desain penelitian atau bab metode.
---

# Rancangan Metodologi

## Tujuan

Memastikan metode **menjawab pertanyaan penelitian**, bisa diulang orang lain, dan setiap keputusannya punya alasan. Metode yang bagus bukan yang rumit, tetapi yang cocok.

## Prinsip

1. **Pertanyaan menentukan metode**, bukan sebaliknya.
2. **Setiap keputusan ditulis alasannya**: kenapa metode ini, kenapa data ini, kenapa parameter ini.
3. **Bisa direplikasi**: pembaca yang teliti seharusnya bisa mengulang langkahmu.
4. **Keterbatasan diakui di awal**, bukan disembunyikan.

## Memilih Pendekatan

| Jenis pertanyaan | Pendekatan yang umum |
|---|---|
| Seberapa besar, seberapa sering, apakah berbeda atau berhubungan? | Kuantitatif (survei, korelasional, eksperimen, kuasi-eksperimen) |
| Bagaimana dan mengapa terjadi, apa maknanya bagi pelaku? | Kualitatif (studi kasus, fenomenologi, etnografi, grounded theory) |
| Butuh angka sekaligus penjelasan mendalam? | Metode campuran |
| Membuat dan menguji produk, sistem, atau model pembelajaran? | Penelitian pengembangan (R&D, design science) |
| Membandingkan algoritma atau model pada data? | Eksperimen komputasi |
| Merangkum bukti yang sudah ada secara sistematis? | Tinjauan pustaka sistematis |

## Komponen yang Harus Ada

| Komponen | Pertanyaan yang harus terjawab |
|---|---|
| Desain penelitian | Apa jenisnya dan kenapa cocok? |
| Populasi, sampel, atau sumber data | Siapa atau apa yang diteliti, bagaimana dipilih, berapa banyak? |
| Variabel atau konsep | Apa yang diukur dan bagaimana didefinisikan? |
| Instrumen atau alat | Apa yang dipakai mengumpulkan data? Sudah diuji? |
| Prosedur | Langkah demi langkah, urut, dengan waktu dan tempat |
| Teknik analisis | Bagaimana data diolah untuk menjawab tiap pertanyaan? |
| Validitas dan reliabilitas (atau keabsahan) | Bagaimana kualitas data dijamin? |
| Etika | Persetujuan, anonimisasi, izin, risiko |
| Keterbatasan | Apa yang tidak bisa disimpulkan dari desain ini? |

## Panduan per Jenis

### Kuantitatif
- Definisikan variabel secara operasional (bagaimana diukur).
- Instrumen kuesioner perlu uji validitas dan reliabilitas (misalnya konsistensi internal dengan Cronbach's alpha, dengan ambang yang disebutkan sumber metodologi yang kamu pakai).
- Tentukan teknik sampling dan jelaskan alasannya. Rumus penentuan sampel seperti Slovin sering dipakai tanpa memahami asumsinya, jadi pastikan rumus yang dipilih cocok dengan populasi dan tujuan, dan alasan pemilihannya tertulis. Alternatif yang sering dipakai: Cochran, atau analisis daya (misalnya dengan G*Power) untuk penelitian inferensial.
- Rencanakan uji statistik sebelum mengumpulkan data (lihat skill 06).
- Eksperimen: jelaskan kelompok, perlakuan, kontrol variabel pengganggu, dan cara pengacakan bila ada.

### Kualitatif
- Jelaskan pemilihan partisipan atau kasus (purposive, snowball) dan alasannya.
- Instrumen utama adalah peneliti, jadi jelaskan posisi dan potensi bias peneliti.
- Teknik pengumpulan: wawancara, observasi, dokumen. Siapkan panduan wawancara.
- Analisis: misalnya analisis tematik atau model Miles dan Huberman, dengan langkah yang jelas.
- Keabsahan data: kredibilitas, transferabilitas, dependabilitas, konfirmabilitas, lewat triangulasi, member checking, jejak audit.
- Hentikan pengumpulan data ketika informasi sudah jenuh (saturasi), dan jelaskan bagaimana kamu menilainya.

### Metode Campuran
- Jelaskan urutan dan tujuan: kualitatif menjelaskan kuantitatif, atau sebaliknya, atau keduanya paralel.
- Jelaskan bagaimana kedua jenis data digabungkan.

### Pengembangan (R&D, Sistem, Produk)
- Pilih model yang diikuti dan sebut sumbernya: ADDIE, 4D, Borg dan Gall untuk pengembangan produk pendidikan; waterfall, prototyping, atau agile untuk pengembangan perangkat lunak.
- Tahapan: analisis kebutuhan, perancangan, pengembangan, uji ahli atau uji fungsional, uji coba pengguna, revisi, evaluasi.
- Tentukan indikator keberhasilan sebelum pengujian (misalnya kriteria kelayakan, waktu respons, tingkat kepuasan), dan alat ukurnya.
- Dokumentasikan keputusan perancangan dan alasannya, bukan hanya hasil akhirnya.

### Eksperimen Komputasi dan Pembelajaran Mesin
- Jelaskan dataset: sumber, ukuran, distribusi kelas, praproses, dan lisensinya.
- Pisahkan data latih, validasi, dan uji dengan benar. Pastikan **tidak ada kebocoran data** (data uji tidak boleh memengaruhi pelatihan atau pemilihan model).
- Tetapkan model pembanding (baseline) dan metrik evaluasi yang sesuai masalah.
- Catat konfigurasi: hiperparameter, versi pustaka, perangkat keras, seed acak.
- Ulangi eksperimen beberapa kali bila ada unsur acak dan laporkan variasinya.

### Tinjauan Pustaka Sistematis
- Tulis protokol sebelum mencari: pertanyaan, database, string, kriteria inklusi dan eksklusi, penilaian kualitas.
- Laporkan alur seleksi (misalnya dengan PRISMA). Di bidang rekayasa perangkat lunak, pedoman Kitchenham sering dirujuk.

## Etika

- Informed consent tertulis atau terekam untuk partisipan.
- Anonimkan data pribadi. Simpan data dengan aman.
- Dapatkan izin lokasi atau lembaga bila perlu.
- Penelitian yang melibatkan manusia dalam konteks tertentu (terutama kesehatan) bisa membutuhkan persetujuan komite etik. Cek aturan institusimu.
- Jangan memasukkan data pribadi responden ke alat AI tanpa izin.

## Format Keluaran: Tabel Keputusan Metode

| Keputusan | Pilihan | Alasan | Sumber metodologi | Risiko atau batasan |
|---|---|---|---|---|

## Aturan untuk AI

- Tanyakan pertanyaan penelitian dan jenis data sebelum menyarankan metode.
- Beri dua atau tiga opsi dengan kelebihan dan kekurangan, bukan satu jawaban mutlak.
- Jangan mengarang angka seperti ukuran sampel yang "sudah dipakai". Sampel dan hasil adalah milik penulis.
- Jangan menulis bagian metode yang menyatakan prosedur belum dilakukan sudah terjadi. Gunakan bentuk rencana bila masih proposal.
- Rujuk sumber metodologi yang terverifikasi (skill 01) untuk setiap teknik penting.

## Kesalahan Umum

- Metode tidak menjawab pertanyaan penelitian.
- Instrumen dipakai tanpa uji.
- Sampel kecil atau tidak representatif tetapi klaim digeneralisasi.
- Kebocoran data pada eksperimen model.
- Tidak ada pembanding.
- Menyebut nama metode tanpa menjelaskan langkahnya.
- Teknik analisis dipilih setelah melihat data, supaya hasilnya "bagus".

## Checklist

- [ ] Setiap pertanyaan penelitian punya cara menjawab yang jelas.
- [ ] Setiap keputusan punya alasan tertulis.
- [ ] Instrumen sudah diuji atau punya rencana uji.
- [ ] Teknik analisis ditetapkan sebelum pengumpulan data.
- [ ] Etika dan izin dipertimbangkan.
- [ ] Orang lain bisa mengulang langkah dari deskripsi ini.
- [ ] Keterbatasan dinyatakan.

---
name: data-tabel-chart-jujur
description: Aturan mengolah data, memilih uji statistik atau metrik, melaporkan hasil, serta membuat tabel dan grafik yang akurat dan tidak menyesatkan. Gunakan saat menganalisis data penelitian atau menyajikan hasil.
---

# Data, Tabel, dan Grafik yang Jujur

## Tujuan

Memastikan semua angka berasal dari data nyata, analisis sesuai jenis data, dan penyajian tidak membuat pembaca salah paham.

## Aturan Emas

1. **Angka hanya berasal dari data penelitian nyata.** AI tidak boleh membuat, memperkirakan, atau "melengkapi" angka untuk hasil.
2. **Setiap angka bisa ditelusuri** ke data mentah dan langkah pengolahannya.
3. **Semua keputusan pengolahan dicatat**: data dibuang, diganti, atau diubah, beserta alasannya.
4. **Data ilustrasi harus berlabel jelas** "contoh ilustrasi" dan tidak boleh muncul sebagai hasil.
5. **Kesimpulan tidak boleh lebih kuat dari datanya.**

## Alur Analisis

```
Data mentah → Pembersihan (dicatat) → Eksplorasi → Uji asumsi → Analisis → Interpretasi → Penyajian
```

Simpan salinan data mentah yang tidak diubah. Semua perubahan dilakukan pada salinan, dengan skrip atau catatan langkah.

## Pembersihan Data

- Periksa data hilang: berapa banyak, di variabel mana, apa penyebabnya. Catat cara penanganan (dibuang, diimputasi) dan alasannya.
- Periksa pencilan (outlier): selidiki dulu, apakah kesalahan input atau nilai nyata. Jangan membuang hanya karena "mengganggu hasil".
- Periksa duplikasi, rentang nilai yang mustahil, dan format yang tidak konsisten.
- Laporkan ukuran data sebelum dan sesudah pembersihan.

## Memilih Uji Statistik

Pilihan cepat. Selalu cek asumsi dan rujuk buku metodologi yang kamu pakai.

| Tujuan | Data memenuhi asumsi (parametrik) | Asumsi tidak terpenuhi (nonparametrik) |
|---|---|---|
| Bandingkan 2 kelompok independen | Uji t independen | Mann-Whitney U |
| Bandingkan 2 pengukuran berpasangan | Uji t berpasangan | Wilcoxon signed-rank |
| Bandingkan 3 kelompok atau lebih | ANOVA satu arah | Kruskal-Wallis |
| Hubungan 2 variabel numerik | Korelasi Pearson | Korelasi Spearman |
| Hubungan 2 variabel kategorik | Chi-square (atau uji Fisher untuk sel kecil) | |
| Prediksi dari satu atau lebih variabel | Regresi linear atau logistik | |

Asumsi yang umum diperiksa: normalitas (misalnya Shapiro-Wilk), homogenitas varians (misalnya Levene), independensi pengamatan, dan untuk regresi: linearitas, multikolinearitas, dan residual.

## Melaporkan Hasil Statistik

Laporkan lebih dari sekadar nilai p:
- Statistik uji dan derajat bebas.
- Nilai p yang tepat (bukan hanya "p < 0,05").
- **Ukuran efek** (effect size) dan, bila memungkinkan, interval kepercayaan.
- Ukuran sampel tiap kelompok.

Hal yang harus dijaga:
- "Tidak signifikan" bukan berarti "tidak ada pengaruh". Bisa jadi sampel terlalu kecil.
- "Signifikan" bukan berarti "penting". Efeknya bisa sangat kecil.
- **Korelasi bukan kausalitas.** Jangan menulis "menyebabkan" untuk desain korelasional.
- Jangan menguji banyak hal lalu hanya melaporkan yang signifikan (p-hacking). Laporkan semua uji yang direncanakan.

## Eksperimen Model dan Pembelajaran Mesin

| Hal | Aturan |
|---|---|
| Pembagian data | Latih, validasi, uji terpisah. Tidak ada kebocoran. |
| Kelas tidak seimbang | Laporkan distribusinya. Jangan hanya mengandalkan akurasi. |
| Metrik | Pilih sesuai masalah: akurasi, presisi, recall, F1, AUC, MAE, RMSE, dan lainnya. Jelaskan alasan pemilihan. |
| Pembanding | Selalu ada baseline yang wajar. |
| Variasi | Ulangi dengan seed berbeda atau validasi silang, laporkan rata-rata dan simpangan. |
| Ablation | Bila mengklaim komponen tertentu penting, buktikan dengan menghilangkannya. |
| Generalisasi | Uji pada data dari sumber berbeda bila memungkinkan. Bila tidak, nyatakan sebagai keterbatasan. |

Jangan memilih metrik atau konfigurasi hanya karena menghasilkan angka paling tinggi pada data uji. Pemilihan model dilakukan pada data validasi.

## Memilih Grafik

| Tujuan | Grafik yang cocok |
|---|---|
| Perbandingan antarkategori | Batang (bar) |
| Perubahan terhadap waktu | Garis |
| Hubungan dua variabel numerik | Sebar (scatter) |
| Distribusi data | Histogram, box plot |
| Komposisi sederhana (sedikit bagian) | Batang bertumpuk atau pie dengan sedikit irisan |
| Matriks kesalahan klasifikasi | Heatmap confusion matrix |

Hindari: grafik 3D, pie dengan banyak irisan, sumbu vertikal yang dipotong sehingga selisih kecil tampak besar, warna yang sulit dibedakan, dan hiasan yang tidak menambah informasi.

Setiap grafik harus punya: judul atau keterangan yang jelas, label sumbu dengan satuan, legenda bila lebih dari satu seri, jumlah data (n), dan sumber.

## Tabel

- Satu tabel, satu pesan utama.
- Angka diratakan, desimal konsisten, satuan jelas.
- Sorot hal yang penting, jangan memadatkan semuanya.
- Penempatan judul tabel dan gambar mengikuti pedoman institusi atau jurnal. Pola yang umum di kampus Indonesia: judul tabel di atas, judul gambar di bawah. APA 7 menaruh keduanya di atas.
- Setiap tabel dan gambar harus dirujuk dan dijelaskan di teks. Jangan hanya ditempel.

## Interpretasi

Urutan menulis hasil: **apa yang ditemukan → seberapa besar → seberapa yakin → apa artinya → apa batasnya.**

Contoh bentuk kalimat (angka fiktif):
> Rata-rata waktu pencatatan turun dari 6,2 menit menjadi 3,9 menit (n = 30; uji t berpasangan, t(29) = 5,1; p < 0,001; d = 0,93). Penurunan ini cukup besar, tetapi pengukuran hanya dilakukan di satu toko selama dua minggu.

## Aturan untuk AI

- Hitung dan sajikan hanya dari data yang diberikan. Jika datanya kurang, minta, jangan mengira.
- Tunjukkan langkah dan rumus supaya penulis bisa memeriksa.
- Bila pengguna meminta contoh data, beri label **ILUSTRASI** dan peringatkan agar tidak dipakai sebagai hasil.
- Tolak permintaan membuat data agar hasil terlihat "signifikan".
- Peringatkan bila interpretasi penulis melampaui data.

## Kesalahan Umum

- Menggunakan uji yang tidak cocok dengan jenis data.
- Tidak memeriksa asumsi.
- Hanya melaporkan nilai p.
- Menganggap korelasi sebagai sebab.
- Grafik yang menyesatkan.
- Metrik tunggal untuk data tidak seimbang.
- Tabel besar tanpa penjelasan di teks.

## Checklist

- [ ] Semua angka bisa ditelusuri ke data mentah.
- [ ] Langkah pembersihan dicatat.
- [ ] Asumsi uji diperiksa dan dilaporkan.
- [ ] Ukuran efek dan n dilaporkan.
- [ ] Tidak ada klaim kausal dari data korelasional.
- [ ] Grafik berlabel lengkap dan tidak menyesatkan.
- [ ] Tidak ada data ilustrasi yang tersisa sebagai hasil.
- [ ] Tiap tabel dan gambar dirujuk dan dijelaskan di teks.

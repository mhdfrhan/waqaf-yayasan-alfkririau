# BAB IV
# HASIL DAN PEMBAHASAN

## 4.1. Hasil

Pelaksanaan Kerja Praktek yang dilakukan pada Yayasan Wakaf Islam Al-Fikri Riau menghasilkan sebuah Sistem Informasi Manajemen Wakaf dan Infaq berbasis *website*. Sistem yang dikembangkan bertujuan untuk mempermudah proses publikasi program wakaf dan infaq, simulasi perhitungan wakaf, penerimaan transaksi donasi secara daring maupun *offline*, pencatatan penyaluran dana (*disbursement*) pada Buku Besar Transparansi Publik, serta penerbitan Sertifikat Wakaf digital ber-*QR Code* secara lebih terstruktur dan efisien. Sistem ini dirancang menyesuaikan struktur kelembagaan Yayasan Wakaf Islam Al-Fikri Riau yang menaungi dua unit pengelola dana umat, yakni **Badan Wakaf Al-Fikri** untuk pengelolaan program-program berakad wakaf serta **Unit Pengumpul Zakat (UPZ) Al-Fikri** untuk pengelolaan program infaq pendidikan, beasiswa yatim dhuafa, dan sosial dakwah.

Selama kegiatan Kerja Praktek berlangsung, penulis melaksanakan beberapa tahapan kegiatan yang dimulai dari proses pengamatan langsung (*observasi*) terhadap prosedur penghimpunan dan pencatatan dana yang sedang berjalan di sekretariat yayasan, pengumpulan data melalui wawancara bersama pengurus dan staf keuangan, analisis kebutuhan sistem, hingga perancangan pemodelan dan implementasi sistem informasi. Dengan adanya sistem informasi berbasis *website* ini, proses pelayanan wakif dan rekapitulasi laporan keuangan yayasan diharapkan dapat berjalan lebih efektif serta meminimalkan potensi kesalahan maupun keterlambatan dalam pencatatan transaksi donasi.

Adapun *logbook* kegiatan yang dilakukan selama pelaksanaan Kerja Praktek di Yayasan Wakaf Islam Al-Fikri Riau dapat dilihat pada Tabel 4. 1 berikut:

**Tabel 4. 1** Logbook pelaksanaan kerja praktek

| No. | Tanggal / Minggu | Aktivitas Kegiatan |
| :-: | :--- | :--- |
| 1 | 7 – 13 November 2026 | Melakukan pengajuan administrasi Kerja Praktek secara resmi dari kampus kepada pihak Yayasan Wakaf Islam Al-Fikri Riau serta melakukan koordinasi awal dengan pengurus sekretariat yayasan terkait jadwal pelaksanaan Kerja Praktek. |
| 2 | 14 – 20 November 2026 | Melakukan observasi langsung terhadap kegiatan operasional penghimpunan serta pencatatan dana pada Badan Wakaf Al-Fikri dan UPZ Al-Fikri, serta melaksanakan wawancara bersama pengurus dan bendahara yayasan untuk mengidentifikasi permasalahan pada sistem konvensional. |
| 3 | 21 – 27 November 2026 | Menganalisis kebutuhan sistem informasi yang akan dibangun berdasarkan hasil observasi dan wawancara, menyusun daftar kebutuhan fungsional dan non-fungsional, serta memetakan pembagian hak akses pengguna (*Role-Based Access Control*). |
| 4 | 28 November – 4 Desember 2026 | Melakukan perancangan sistem menggunakan diagram *Unified Modeling Language* (UML) yang meliputi *Use Case Diagram*, *Flowchart Sistem*, *Activity Diagram*, *Sequence Diagram*, *Class Diagram*, serta merancang struktur basis data (*Entity Relationship Diagram*) dan rancangan antarmuka (*wireframe*). |
| 5 | 5 – 11 Desember 2026 | Melakukan implementasi fondasi sistem dan basis data menggunakan *Framework* Laravel 13, React.js, Inertia.js, Tailwind CSS, dan MySQL, serta membangun fitur autentikasi multi-peran, halaman Beranda, Kalkulator Wakaf, dan Katalog Program Wakaf/Infaq. |
| 6 | 12 – 18 Desember 2026 | Mengembangkan fitur transaksi donasi daring yang terintegrasi dengan *payment gateway* Midtrans (kanal QRIS dan *Virtual Account*) beserta pembaruan status otomatis melalui *webhook*, generator Sertifikat Digital ber-*QR Code*, halaman Buku Besar Transparansi Publik, serta fitur Klaim Donasi Tamu pada Dasbor Wakif. |
| 7 | 19 – 24 Desember 2026 | Mengembangkan fitur Panel Administrasi untuk pengurus yayasan yang mencakup Dasbor Analitik, pengelolaan program dan kabar perkembangan, pencatatan donasi *offline*, pengelolaan penyaluran dana (*disbursement*) beserta bukti BAST/LPJ, pengaturan profil dan rekening bank yayasan, *Audit Log*, serta ekspor laporan CSV/Excel. |
| 8 | 26 – 31 Desember 2026 | Melaksanakan pengujian fungsional sistem menggunakan metode *Black-Box Testing*, melakukan pengujian penerimaan pengguna (*User Acceptance Testing* / UAT) bersama pengurus yayasan dan donatur, serta menyusun laporan akhir Kerja Praktek. |

## 4.2. Pembahasan

### 4.2.1. Analisis Sistem

Analisis sistem merupakan tahapan awal dalam pengembangan perangkat lunak yang bertujuan mengidentifikasi permasalahan operasional di lapangan serta merumuskan kebutuhan sistem yang akan dibangun [18], [20]. Proses analisis ini dilakukan berdasarkan hasil observasi langsung dan wawancara bersama pengurus harian serta bagian keuangan di lingkungan Yayasan Wakaf Islam Al-Fikri Riau (Badan Wakaf Al-Fikri dan UPZ Al-Fikri).

Berdasarkan hasil pengamatan yang dilakukan, prosedur penyampaian informasi program wakaf di lingkungan *Islamic Green School* (TK IT, SD IT, SMP IT, dan SMA IT Al-Fikri) maupun masyarakat umum sebelumnya masih mengandalkan media cetak dan pesan WhatsApp. Calon wakif yang ingin berdonasi harus menyalin nomor rekening secara manual dan mengirimkan foto bukti transfer melalui WhatsApp untuk diperiksa satu per satu oleh staf keuangan. Selain itu, rekapitulasi dana masuk dan pengeluaran penyaluran dana (*disbursement*) masih dicatat pada berkas *spreadsheet* terpisah, belum tersedia halaman buku besar transparansi yang dapat diakses langsung oleh publik, serta pembuatan sertifikat wakaf masih dilakukan secara manual tanpa kode verifikasi keaslian. Oleh karena itu, diperlukan suatu Sistem Informasi Manajemen Wakaf dan Infaq berbasis *website* yang mampu mengintegrasikan katalog program, pembayaran daring otomatis, pencatatan penyaluran dana, dan penerbitan sertifikat digital dalam satu basis data terpusat [5], [9].

Sistem yang dikembangkan dapat diakses melalui peramban (*browser*) oleh enam kategori pengguna dengan pembagian hak akses yang berbeda sesuai tugasnya, yaitu Pengunjung Publik (Tamu), *Wakif / Donatur*, *Admin Konten*, *Admin Keuangan*, *Auditor (Pengawas)*, serta *Super Admin* [12], [13]. Berdasarkan hasil analisis yang telah dilakukan, kebutuhan sistem yang dikembangkan pada Yayasan Wakaf Islam Al-Fikri Riau dibagi menjadi dua bagian, yaitu kebutuhan fungsional dan kebutuhan non-fungsional:

1. **Kebutuhan Fungsional**  
   Kebutuhan fungsional merupakan kebutuhan yang berkaitan langsung dengan fungsi atau layanan utama yang harus disediakan oleh sistem agar dapat mendukung kegiatan operasional penghimpunan, pengelolaan, dan pelaporan dana wakaf maupun infaq di Yayasan Wakaf Islam Al-Fikri Riau [18]. Adapun kebutuhan fungsional pada sistem ini adalah sebagai berikut:

   a) **Autentikasi dan Pengaturan Hak Akses Pengguna**  
      Sistem menyediakan fitur pendaftaran akun wakif, masuk ke sistem (*login*), dan keluar dari sistem (*logout*) dengan pembagian hak akses berbasis peran (*Role-Based Access Control*) yang membedakan wewenang antara *Wakif / Donatur*, *Admin Konten*, *Admin Keuangan*, *Auditor*, dan *Super Admin* [12], [13]. Sistem juga mendukung pengaturan profil akun serta keamanan autentikasi dua faktor (*Two-Factor Authentication* / 2FA).

   b) **Katalog Program Wakaf/Infaq dan Kalkulator Wakaf**  
      Sistem menampilkan halaman beranda dan katalog lima kategori program wakaf maupun infaq lengkap dengan informasi persentase dana terkumpul, sisa hari pengumpulan, rincian alokasi penggunaan dana, pilihan paket kontribusi, serta kabar penyaluran terbaru. Selain itu, sistem menyediakan fitur Kalkulator Wakaf interaktif untuk membantu calon wakif menghitung simulasi wakaf tunai, wakaf aset profesi, maupun wakaf kolektif patungan.

   c) **Transaksi Donasi Daring (Midtrans) dan Pencatatan Donasi Offline**  
      Sistem menyediakan formulir ikrar donasi daring bagi pengunjung tamu maupun wakif terdaftar dengan pilihan menanggung biaya layanan transaksi, opsi donasi anonim (*Hamba Allah*), penamaan wakaf atas nama orang lain (*badal wakaf*), serta doa kebaikan. Pembayaran daring diproses melalui integrasi *payment gateway* Midtrans (kanal QRIS dan *Virtual Account* BNI, BRI, Mandiri, Permata) yang status pelunasannya diperbarui secara otomatis melalui *webhook* [10], [11]. Di samping itu, *Admin Keuangan* dapat mencatat transaksi donasi *offline* (tunai atau setoran langsung di sekretariat) dan mengelola status transaksi melalui Panel Administrasi.

   d) **Penerbitan Sertifikat Wakaf Digital dan Verifikasi QR Code**  
      Sistem secara otomatis menerbitkan kode sertifikat unik bagi setiap transaksi donasi yang telah berstatus lunas (`paid`) dan menyediakan fitur unduh Kuitansi serta Sertifikat Wakaf / Sertifikat Apresiasi Infaq digital dalam format gambar PNG. Setiap sertifikat dilengkapi *QR Code* yang apabila dipindai akan mengarahkan pengguna langsung ke halaman resmi status transaksi (`/donasi/{code}`) untuk memastikan keaslian dokumen [7], [8].

   e) **Buku Besar Transparansi Publik dan Cek Status Donasi**  
      Sistem menyajikan halaman Buku Besar Transparansi Publik (`/transparansi`) yang menampilkan akumulasi dana terhimpun, total dana tersalurkan, sisa saldo kas amanah, daftar rekening bank syariah resmi yayasan, tabel mutasi dana masuk terverifikasi, serta rincian penyaluran dana (*disbursement*) beserta bukti dokumen BAST/LPJ [3], [9]. Tersedia pula halaman Cek Donasi (`/cek-donasi`) bagi donatur untuk memeriksa status transaksinya menggunakan kombinasi nomor *invoice* dan 4 digit terakhir nomor telepon.

   f) **Dasbor Wakif dan Klaim Riwayat Donasi Tamu**  
      Sistem menyediakan halaman dasbor khusus bagi *Wakif / Donatur* untuk memantau riwayat kontribusi pribadinya, mengunduh ulang sertifikat digital, serta mengklaim riwayat donasi yang pernah dilakukan sebelum memiliki akun (*guest donation claim*) berdasarkan pencocokan nomor telepon atau alamat surel yang ternormalisasi.

   g) **Manajemen Program, Penyaluran Dana (Disbursement), dan Konten Portal**  
      Pada Panel Administrasi, *Admin Konten* dan *Super Admin* dapat menambah, mengubah, dan menghapus data program wakaf/infaq, paket kontribusi, kabar perkembangan program (*program updates*), spanduk utama (*banner*), daftar pertanyaan umum (*FAQ*), serta memantau pesan kontak masuk. Sementara itu, *Admin Keuangan* dan *Super Admin* dapat mencatat realisasi penyaluran dana (*disbursement*) lengkap dengan nomor BAST/LPJ, unit penerima manfaat, dan unggah foto dokumentasi penyaluran.

   h) **Dasbor Analitik, Ekspor Laporan Keuangan, dan Audit Log**  
      Sistem menyajikan halaman Dasbor Analitik bagi pengurus dan *Auditor* yang menampilkan statistik penghimpunan, grafik tren donasi 6 bulan terakhir, serta komposisi dana per kategori program. Sistem juga menyediakan fitur pengunduhan laporan rekapitulasi donasi dalam format CSV dan Excel (`.xls`), pengelolaan akun pengguna serta identitas yayasan oleh *Super Admin*, dan pencatatan jejak aktivitas sistem pada tabel *Audit Log*.

2. **Kebutuhan Non-Fungsional**  
   Kebutuhan non-fungsional merupakan kebutuhan yang berkaitan dengan kualitas operasional, keamanan, performa, serta kenyamanan penggunaan sistem informasi secara keseluruhan [18]. Adapun kebutuhan non-fungsional pada sistem ini adalah sebagai berikut:

   a) **Keamanan Sistem dan Validasi Transaksi (*Security*)**  
      Sistem wajib melindungi data akun pengguna dan catatan transaksi keuangan yayasan. Kata sandi disimpan dalam bentuk terenkripsi (*hashed*), akun berstatus nonaktif ditolak saat mencoba masuk, serta notifikasi pembayaran yang masuk ke *webhook* Midtrans wajib divalidasi menggunakan tanda tangan kriptografis `SHA-512` (*signature key*) sebelum mengubah status donasi menjadi lunas [10], [11]. Selain itu, nama donatur yang memilih opsi anonim disamarkan sebagai *Hamba Allah* pada seluruh halaman publik.

   b) **Pengendalian Hak Akses Berbasis Peran (*Access Control*)**  
      Seluruh rute Panel Administrasi dilindungi oleh *middleware* pemeriksaan peran (`EnsureUserHasRole`) sehingga setiap pengurus hanya dapat mengakses modul yang sesuai dengan wewenangnya [12], [13]. Peran *Auditor (Pengawas)* dibatasi hanya pada akses baca (*read-only*) dan dicegah melakukan perubahan data (`POST`, `PUT`, `PATCH`, maupun `DELETE`) demi menjaga independensi pengawasan internal.

   c) **Kemudahan Penggunaan (*Usability*)**  
      Antarmuka sistem dirancang secara bersih, rapi, dan intuitif menggunakan Tailwind CSS sehingga mudah dipahami oleh calon wakif dari berbagai kalangan usia maupun oleh staf pengurus yayasan tanpa memerlukan pelatihan teknis yang rumit [16].

   d) **Performa dan Kecepatan Navigasi (*Performance*)**  
      Sistem dibangun dengan arsitektur *Single Page Application* (SPA) menggunakan React.js dan Inertia.js sehingga perpindahan antarhalaman katalog, kalkulator wakaf, maupun tabel administrasi berlangsung cepat tanpa harus memuat ulang seluruh halaman peramban (*full page reload*) [14], [15].

   e) **Aksesibilitas dan Portabilitas Perangkat (*Portability*)**  
      Sistem dikembangkan berbasis web responsif sehingga dapat diakses dengan baik melalui berbagai ukuran layar perangkat, mulai dari telepon pintar (*smartphone*) dan tablet yang digunakan donatur saat memindai QRIS hingga komputer meja atau laptop yang digunakan pengurus di sekretariat yayasan.

---

### 4.2.2. Perancangan Sistem

Tahap perancangan sistem bertujuan menerjemahkan spesifikasi kebutuhan fungsional yang telah dianalisis ke dalam bentuk pemodelan visual, struktur basis data, serta rancangan antarmuka sebelum diimplementasikan menjadi kode program [18], [21]. Dalam perancangan Sistem Informasi Manajemen Wakaf dan Infaq pada Yayasan Wakaf Islam Al-Fikri Riau, penulis menggunakan pemodelan *Unified Modeling Language* (UML) yang meliputi *Use Case Diagram*, *Flowchart Sistem*, *Activity Diagram*, *Sequence Diagram*, dan *Class Diagram*, serta perancangan basis data menggunakan *Entity Relationship Diagram* (ERD). Berikut adalah penjelasan mengenai diagram-diagram perancangan tersebut:

1. **Use Case Diagram**  
   *Use Case Diagram* digunakan untuk menggambarkan interaksi fungsional antara aktor pengguna dengan layanan-layanan yang tersedia di dalam sistem. Rancangan *Use Case Diagram* Sistem Informasi Manajemen Wakaf dan Infaq Yayasan Wakaf Islam Al-Fikri Riau ditunjukkan pada Gambar 4. 1.

   ![Use Case Diagram](../assets/diagrams/01-use-case-diagram.png)

   **Gambar 4. 1** Use Case Diagram

   Berdasarkan Gambar 4. 1, *Use Case Diagram* menggambarkan interaksi antara enam aktor pengguna dengan dua belas layanan utama di dalam sistem sesuai pembagian wewenang *Role-Based Access Control* (RBAC) [12], [13]:
   a) **Aktor Pengunjung Publik (Tamu)** merupakan masyarakat umum yang mengakses portal tanpa perlu masuk (*login*) terlebih dahulu. Pengunjung publik dapat menjelajahi katalog program dan menggunakan Kalkulator Wakaf, melakukan transaksi donasi wakaf maupun infaq secara daring melalui Midtrans (QRIS dan *Virtual Account*), memeriksa status donasi serta mengunduh sertifikat digital ber-*QR Code*, dan melihat Buku Besar Transparansi Publik.
   b) **Aktor Wakif / Donatur** merupakan donatur terdaftar yang telah masuk ke dalam sistem. Selain dapat menjalankan seluruh layanan publik, *Wakif / Donatur* memiliki akses khusus untuk membuka Dasbor Wakif guna memantau portofolio donasinya serta mengklaim riwayat donasi tamu (*guest donation claim*) yang pernah dilakukan sebelum memiliki akun.
   c) **Aktor Admin Konten** berperan mengelola publikasi informasi pada portal yayasan. Setelah melakukan *login*, *Admin Konten* dapat mengelola data program wakaf dan infaq beserta paket kontribusi dan kabar perkembangan program (*program updates*), serta mengelola konten spanduk (*banner*), daftar pertanyaan umum (*FAQ*), dan pesan kontak dari masyarakat.
   d) **Aktor Admin Keuangan** bertugas mengelola administrasi keuangan pada Badan Wakaf Al-Fikri dan UPZ Al-Fikri. Setelah melakukan *login*, *Admin Keuangan* dapat mencatat transaksi donasi *offline*, mengelola status transaksi donasi, mencatat penyaluran dana (*disbursement*) beserta unggah bukti BAST/LPJ, melihat dasbor analitik, serta mengunduh laporan keuangan dalam format CSV/Excel.
   e) **Aktor Auditor (Pengawas)** mewakili Dewan Pengawas Yayasan yang menjalankan fungsi pengawasan internal. Setelah *login*, *Auditor* dapat memeriksa Buku Besar Transparansi Publik, memantau Dasbor Analitik dan *Audit Log*, serta mengunduh laporan rekapitulasi keuangan dengan hak akses baca saja (*read-only*) tanpa dapat mengubah data operasional.
   f) **Aktor Super Admin** mewakili pimpinan pengurus yayasan yang memegang hak akses penuh terhadap seluruh modul sistem, mencakup pengelolaan program dan konten, pengelolaan transaksi donasi dan penyaluran dana, pemantauan dasbor analitik dan *Audit Log*, hingga pengelolaan akun pengguna lintas peran (RBAC), rekening bank resmi, dan profil identitas yayasan.

2. **Flowchart Sistem**  
   *Flowchart* atau bagan alir digunakan untuk memberikan gambaran visual mengenai urutan proses dan logika percabangan yang terjadi di dalam sistem dari awal hingga akhir. Rancangan *Flowchart Sistem* untuk alur transaksi donasi wakaf/infaq daring hingga penerbitan dan verifikasi sertifikat digital ditunjukkan pada Gambar 4. 2.

   ![Flowchart Sistem](../assets/diagrams/02-flowchart-sistem.png)

   **Gambar 4. 2** Flowchart Sistem

   *Flowchart* pada Gambar 4. 2 menggambarkan tahapan proses penyaluran donasi oleh wakif pada Sistem Informasi Manajemen Wakaf dan Infaq Yayasan Wakaf Islam Al-Fikri Riau. Proses dimulai ketika wakif membuka portal web dan memilih program wakaf atau infaq pada katalog. Selanjutnya, wakif mengisi formulir ikrar donasi yang meliputi nominal atau paket kontribusi, identitas wakif, doa, serta pilihan kanal pembayaran daring (QRIS atau *Virtual Account*).

   Sistem kemudian memeriksa apakah wakif mencentang opsi kesediaan menanggung biaya layanan transaksi (*admin fee*). Apabila wakif memilih menanggung biaya layanan, sistem menambahkan biaya administrasi kanal pembayaran ke dalam total tagihan sehingga nilai pokok wakaf/infaq tetap utuh 100%. Sebaliknya, apabila tidak dicentang, total tagihan ditetapkan sama dengan nominal pokok donasi. Setelah itu, sistem menyimpan data donasi dengan status menunggu pembayaran (`pending`), meminta kode pembayaran ke *Midtrans API*, dan menampilkan halaman instruksi pembayaran beserta kode QRIS atau nomor *Virtual Account*.

   Pada tahap verifikasi pembayaran, sistem memeriksa apakah pembayaran telah dilunasi dan terverifikasi melalui notifikasi *webhook* Midtrans sebelum batas waktu 24 jam. Jika pembayaran melewati batas waktu 24 jam tanpa pelunasan, status transaksi ditandai kedaluwarsa (`expired`). Namun apabila pembayaran terverifikasi lunas, sistem secara otomatis mengubah status donasi menjadi lunas (`paid`), menerbitkan nomor sertifikat unik, serta memperbarui saldo capaian program dan Buku Besar Transparansi Publik. Pada tahap akhir, wakif dapat melihat dan mengunduh Kuitansi serta Sertifikat Wakaf/Infaq Digital ber-*QR Code*, di mana pemindaian *QR Code* tersebut akan mengarahkan langsung ke halaman verifikasi resmi (`/donasi/{code}`).

3. **Activity Diagram**  
   *Activity Diagram* menggambarkan aliran aktivitas kerja (*workflow*) antara pengguna dan komponen sistem secara terstruktur menggunakan pembagian lajur tanggung jawab (*swimlane*) [18], [21]. Rancangan *Activity Diagram* untuk proses transaksi donasi wakaf dan infaq ditunjukkan pada Gambar 4. 3.

   ![Activity Diagram](../assets/diagrams/03-activity-diagram.png)

   **Gambar 4. 3** Activity Diagram

   Berdasarkan Gambar 4. 3, *Activity Diagram* dibagi ke dalam tiga lajur (*swimlane*), yaitu **Wakif / Donatur**, **Sistem Aplikasi**, dan **Payment Gateway Midtrans & Basis Data**. Alur dimulai ketika wakif membuka halaman katalog dan memilih program wakaf atau infaq yang ingin diikuti. Sistem Aplikasi kemudian menampilkan detail program, persentase capaian dana, serta pilihan paket kontribusi.

   Selanjutnya, wakif mengisi nominal donasi, identitas diri, pesan doa, dan memilih kanal pembayaran QRIS atau *Virtual Account*. Sistem Aplikasi memvalidasi kelengkapan data masukan, menghitung total tagihan, dan menyimpan transaksi awal berstatus `pending`, lalu meminta penerbitan kode bayar kepada layanan Midtrans. Setelah wakif menyelesaikan pembayaran melalui aplikasi perbankan atau dompet digital, Midtrans memproses pelunasan tersebut dan mengirimkan notifikasi HTTP `POST` *Webhook* ke Sistem Aplikasi.

   Sistem Aplikasi kemudian memeriksa keabsahan tanda tangan digital (*signature*) dan status pelunasan transaksi. Apabila pembayaran belum lunas atau tidak sesuai, halaman transaksi tetap menampilkan status menunggu pembayaran atau kedaluwarsa. Apabila valid dan lunas, basis data memperbarui status transaksi menjadi `paid`, menerbitkan kode sertifikat, menambah capaian dana program, serta mencatat mutasi dana masuk ke Buku Besar Transparansi Publik. Sistem selanjutnya menyiapkan tampilan kuitansi dan Sertifikat Wakaf/Infaq Digital ber-*QR Code* untuk diunduh oleh wakif.

4. **Sequence Diagram**  
   *Sequence Diagram* digunakan untuk menggambarkan urutan interaksi dan pertukaran pesan (*message*) antar-objek di dalam sistem berdasarkan urutan waktu eksekusi proses [18]. Rancangan *Sequence Diagram* untuk proses transaksi donasi daring dan rekonsiliasi *webhook* Midtrans ditunjukkan pada Gambar 4. 4.

   ![Sequence Diagram](../assets/diagrams/04-sequence-diagram.png)

   **Gambar 4. 4** Sequence Diagram

   Pada Sistem Informasi Manajemen Wakaf dan Infaq Yayasan Wakaf Islam Al-Fikri Riau, *Sequence Diagram* pada Gambar 4. 4 memvisualisasikan komunikasi antara aktor **Wakif / Donatur** dengan enam komponen sistem, yaitu **Halaman Donasi (React & Inertia)**, **DonationController & WebhookController**, **MidtransService**, **Server Payment Gateway Midtrans**, **WaqafLedgerService**, dan **Basis Data MySQL**. Urutan aktivitas yang terjadi adalah sebagai berikut:
   a) Wakif mengisi formulir ikrar donasi dan memilih kanal pembayaran (QRIS atau *Virtual Account*) pada Halaman Donasi.
   b) Halaman Donasi mengirimkan permintaan pembuatan transaksi (`POST /donasi`) ke `DonationController`.
   c) `DonationController` menyimpan rekaman donasi awal berstatus `pending` beserta kode *invoice* unik (`INV-WQF-...`) ke dalam Basis Data MySQL.
   d) `DonationController` memanggil `MidtransService` untuk meminta pembuatan transaksi pembayaran (*charge*).
   e) `MidtransService` mengirimkan *payload* rincian transaksi ke Server Payment Gateway Midtrans melalui *Midtrans Core API*.
   f) Server Midtrans mengembalikan respons berisi tautan gambar kode QRIS atau nomor *Virtual Account* perbankan.
   g) Pengendali meneruskan informasi tersebut ke antarmuka pengguna untuk ditampilkan pada halaman instruksi pembayaran (`/donasi/{code}`).
   h) Wakif melakukan pembayaran tagihan melalui kanal QRIS atau *Virtual Account* yang dipilih.
   i) Server Payment Gateway Midtrans mengirimkan notifikasi *webhook* berstatus `settlement` beserta tanda tangan kriptografis `SHA-512` ke `WebhookController`.
   j) Setelah tanda tangan terverifikasi sah, `WebhookController` memanggil metode `markDonationPaid()` pada `WaqafLedgerService`.
   k) `WaqafLedgerService` memperbarui status donasi menjadi `paid`, membentuk kode sertifikat (`certificate_code`), serta menghitung ulang saldo capaian program pada Basis Data MySQL.
   l) Basis data mengembalikan data transaksi yang telah lunas beserta rincian sertifikat ke halaman antarmuka.
   m) Halaman Donasi menampilkan status pembayaran lunas serta menyediakan tombol unduh Sertifikat Wakaf Digital ber-*QR Code* bagi wakif.

5. **Class Diagram**  
   *Class Diagram* merupakan diagram struktural dalam *Unified Modeling Language* (UML) yang memodelkan struktur statis sistem melalui kelas-kelas entitas (*Model*), atribut data yang dimiliki, serta metode atau fungsi yang dijalankan oleh setiap kelas [17], [18]. Rancangan *Class Diagram* pada sistem informasi ini ditunjukkan pada Gambar 4. 5.

   ![Class Diagram](../assets/diagrams/05-class-diagram.png)

   **Gambar 4. 5** Class Diagram

   Sebagaimana ditunjukkan pada Gambar 4. 5, *Class Diagram* memetakan empat belas kelas model utama yang membangun struktur aplikasi berbasis Laravel pada Yayasan Wakaf Islam Al-Fikri Riau. Kelas `ProgramCategory`, `Program`, `ProgramPackage`, dan `ProgramUpdate` menangani pengelompokan kategori akad (wakaf dan infaq), rincian target serta capaian program, pilihan paket kontribusi, dan kabar perkembangan penyaluran. Kelas `User`, `Donation`, `Disbursement`, dan `DisbursementProof` menangani pengelolaan akun pengguna lintas peran (`UserRole`), pencatatan transaksi donasi masuk, pencatatan realisasi penyaluran dana kepada unit penerima manfaat, serta penyimpanan berkas bukti BAST/LPJ. Adapun kelas `AuditLog`, `OfficialBankAccount`, `Banner`, `Faq`, `ContactMessage`, dan `FoundationSetting` berperan mendukung pencatatan jejak audit keamanan, daftar rekening bank syariah resmi yayasan, manajemen konten portal publik, serta konfigurasi identitas kelembagaan yayasan.

6. **Entity Relationship Diagram (ERD)**  
   *Entity Relationship Diagram* (ERD) digunakan untuk memodelkan struktur penyimpanan basis data relasional beserta hubungan kunci utama (*Primary Key*) dan kunci tamu (*Foreign Key*) antar-tabel pada MySQL [17]. Rancangan ERD Sistem Informasi Manajemen Wakaf dan Infaq Yayasan Wakaf Islam Al-Fikri Riau ditunjukkan pada Gambar 4. 6.

   ![Entity Relationship Diagram](../assets/diagrams/06-erd-database.png)

   **Gambar 4. 6** Entity Relationship Diagram

   Gambar ERD di atas menunjukkan 14 tabel basis data yang saling terorganisasi untuk mendukung operasional penghimpunan dan transparansi dana wakaf maupun infaq. Berikut adalah penjelasan relasi antar-tabel utama pada basis data sistem:
   a) **Tabel `program_categories` dengan Tabel Lain**:
      - `program_categories` ↔ `programs`: Relasi *one-to-many* (`1 : N`), di mana satu kategori program akad wakaf atau infaq menaungi banyak program penghimpunan dana melalui kunci tamu `program_category_id`.
   b) **Tabel `programs` dengan Tabel Lain**:
      - `programs` ↔ `program_packages`: Relasi *one-to-many* (`1 : N`), di mana satu program memiliki banyak pilihan paket nominal kontribusi melalui `program_id`.
      - `programs` ↔ `program_updates`: Relasi *one-to-many* (`1 : N`), di mana satu program memiliki banyak artikel kabar perkembangan penyaluran melalui `program_id`.
      - `programs` ↔ `donations`: Relasi *one-to-many* (`1 : N`), di mana satu program menerima banyak transaksi donasi dari para wakif melalui `program_id`.
      - `programs` ↔ `disbursements`: Relasi *one-to-many* (`1 : N`), di mana satu program memiliki banyak catatan pencairan atau penyaluran dana ke unit penerima manfaat melalui `program_id`.
   c) **Tabel `users` dengan Tabel Lain**:
      - `users` ↔ `donations`: Relasi *one-to-many* (`1 : N`), di mana satu pengguna terdaftar (*Wakif / Donatur*) dapat memiliki banyak riwayat transaksi donasi melalui `user_id` (bersifat *nullable* untuk mendukung transaksi donasi tamu yang belum diklaim).
      - `users` ↔ `audit_logs`: Relasi *one-to-many* (`1 : N`), di mana satu pengguna pengurus dapat menghasilkan banyak catatan rekam jejak aktivitas sistem melalui `user_id`.
   d) **Tabel `disbursements` dengan Tabel Lain**:
      - `disbursements` ↔ `disbursement_proofs`: Relasi *one-to-many* (`1 : N`), di mana satu catatan penyaluran dana memiliki satu atau banyak dokumen lampiran bukti penyaluran (foto penyerahan atau dokumen BAST/LPJ) melalui `disbursement_id`.
   e) **Tabel Pendukung Operasional dan Konten Portal**:
      - Tabel `official_bank_accounts`, `banners`, `faqs`, `contact_messages`, dan `foundation_settings` berdiri sebagai tabel master mandiri yang menyimpan daftar rekening bank syariah resmi yayasan, spanduk halaman beranda, daftar tanya jawab publik, pesan masuk dari masyarakat, serta pengaturan profil Yayasan Wakaf Islam Al-Fikri Riau.

7. Perancangan Output

Perancangan keluaran (*output*) disusun untuk menetapkan bentuk informasi dan bukti dokumen yang dihasilkan oleh sistem setelah data donasi maupun penyaluran dana selesai diolah. Keluaran pada sistem ini terbagi menjadi keluaran informasi pada layar (seperti katalog program, buku besar transparansi, dan dasbor) serta keluaran dokumen resmi yang dapat diunduh oleh wakif maupun pengurus yayasan (seperti kuitansi pembayaran, sertifikat wakaf ber-*QR Code*, dan laporan rekapitulasi keuangan).

a) Rancangan Output Katalog dan Detail Program Wakaf/Infaq

Keluaran ini menampilkan informasi capaian penghimpunan dana, sisa waktu program, rincian penggunaan dana, serta daftar wakif yang telah berdonasi pada halaman publik. Rincian komponen keluarannya disajikan pada Tabel 4. 2.

Tabel 4. 2 Rancangan Output Katalog dan Detail Program Wakaf/Infaq

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Kategori & Judul Program | Teks & Label | Menampilkan nama program wakaf/infaq beserta label kategorinya. |
| 2 | Poster Utama Program | Gambar (*WebP/JPG*) | Menampilkan foto kondisi lapangan atau poster kegiatan program. |
| 3 | *Progress Bar* Capaian Dana | Grafik Batang (%) | Menampilkan persentase dana terkumpul dibandingkan target dana. |
| 4 | Nominal Terkumpul & Target | Mata Uang (`Rp`) | Menampilkan jumlah dana masuk yang telah berstatus lunas (*paid*). |
| 5 | Riwayat Kabar Penyaluran | Tabel Ringkas | Menampilkan daftar tanggal, uraian penggunaan, dan nominal dana yang telah dicairkan pada program tersebut. |
| 6 | Daftar Wakif & Doa | Daftar Kartu | Menampilkan nama wakif (atau *Hamba Allah* jika anonim), nominal wakaf, waktu transaksi, serta doa yang dituliskan. |

b) Rancangan Output Kuitansi dan Sertifikat Wakaf Digital Ber-*QR Code*

Keluaran ini merupakan dokumen bukti sah penerimaan amanah wakaf dan infaq yang diterbitkan secara otomatis begitu pembayaran terverifikasi lunas. Setiap dokumen dilengkapi dengan kode unik dan *QR Code* yang terhubung ke halaman verifikasi keaslian sertifikat pada portal yayasan. Rincian komponen keluarannya disajikan pada Tabel 4. 3.

Tabel 4. 3 Rancangan Output Kuitansi dan Sertifikat Wakaf Digital Ber-QR Code

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Nomor Dokumen & *Invoice* | Teks Kode Unik | Kode referensi transaksi (contoh: `WQF-20260315-0084`) dan nomor urut sertifikat wakaf. |
| 2 | Identitas Wakif & Atas Nama | Teks | Nama lengkap donatur serta keterangan wakaf atas nama orang tua atau keluarga apabila diisi. |
| 3 | Program & Nominal Wakaf | Teks & Mata Uang (`Rp`) | Nama program tujuan beserta nilai nominal wakaf dalam angka dan sebutan terbilang. |
| 4 | Tanggal & Metode Pembayaran | Tanggal & Teks | Waktu pelunasan transaksi serta kanal pembayaran yang digunakan (*QRIS*, *Virtual Account*, *E-Wallet*, atau Tunai/Offline). |
| 5 | *QR Code* Verifikasi Publik | Citra *QR Code* | Kode matriks yang mengarahkan pemindai ke halaman cek keaslian dokumen (`/certificates/verify`). |
| 6 | Pengesahan Nazhir Yayasan | Teks & Tanda Tangan | Identitas resmi Yayasan Wakaf Islam Al-Fikri Riau selaku nazhir penerima amanah. |

c) Rancangan Output Buku Besar Transparansi Publik (*Public Ledger*)

Keluaran ini menyajikan rekapitulasi terbuka atas seluruh arus kas masuk dari donasi wakaf/infaq dan arus kas keluar untuk penyaluran program sehingga masyarakat umum maupun wakif dapat memeriksa akuntabilitas pengelolaan dana setiap saat. Rincian komponen keluarannya disajikan pada Tabel 4. 4.

Tabel 4. 4 Rancangan Output Buku Besar Transparansi Publik (Public Ledger)

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Kartu Ringkasan Dana Amanah | Mata Uang (`Rp`) | Menampilkan total dana masuk, total realisasi penyaluran, dan sisa saldo dana amanah yang tersedia. |
| 2 | Waktu & Kode Referensi | Tanggal & Teks | Tanggal pencatatan serta kode *invoice* donasi masuk atau kode referensi penyaluran dana. |
| 3 | Jenis Arus Kas | Label Status | Penanda jenis mutasi apakah merupakan dana masuk (`+`) atau penyaluran dana program (`-`). |
| 4 | Uraian & Program Terkait | Teks | Nama program wakaf/infaq beserta nama wakif (atau *Hamba Allah*) maupun deskripsi belanja penyaluran. |
| 5 | Lampiran Bukti Penyaluran | Tautan Berkas | Tautan untuk melihat foto dokumentasi lapangan atau nota belanja pada setiap baris penyaluran dana. |

d) Rancangan Output Dasbor Wakif dan Klaim Donasi Tamu

Keluaran ini ditujukan bagi wakif terdaftar untuk melihat rekapitulasi kontribusi pribadinya, menautkan transaksi terdahulu yang dilakukan tanpa akun (*guest donation*), serta mengunduh ulang dokumen kuitansi maupun sertifikat wakaf. Rincian komponen keluarannya disajikan pada Tabel 4. 5.

Tabel 4. 5 Rancangan Output Dasbor Wakif dan Klaim Donasi Tamu

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Ringkasan Amal Wakif | Mata Uang (`Rp`) & Angka | Menampilkan akumulasi nominal wakaf/infaq pribadi, jumlah transaksi lunas, dan jumlah sertifikat yang tersedia. |
| 2 | Status Klaim Donasi Tamu | Pesan Notifikasi | Menampilkan hasil pencocokan kode *invoice* dan email/nomor telepon saat wakif menautkan transaksi lama ke akunnya. |
| 3 | Tabel Riwayat Donasi Pribadi | Tabel Data | Menampilkan daftar seluruh transaksi wakaf/infaq milik pengguna lengkap dengan status pembayarannya. |
| 4 | Tombol Unduh Dokumen | Tombol Aksi (*PDF*) | Pintasan langsung untuk melihat dan mengunduh kuitansi resmi maupun sertifikat wakaf ber-*QR Code*. |

e) Rancangan Output Dasbor Analitik dan Laporan Keuangan Admin

Keluaran ini membantu pengurus dan bendahara Yayasan Wakaf Islam Al-Fikri Riau dalam memantau perkembangan penghimpunan dana per bulan serta menghasilkan berkas rekapitulasi keuangan dalam format lembar kerja (*CSV/Excel*) untuk keperluan rapat pengurus dan pelaporan berkala. Rincian komponen keluarannya disajikan pada Tabel 4. 6.

Tabel 4. 6 Rancangan Output Dasbor Analitik dan Laporan Keuangan Admin

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Kartu Statistik Utama Admin | Mata Uang (`Rp`) & Angka | Menampilkan total penghimpunan, total penyaluran, jumlah transaksi menunggu konfirmasi, dan jumlah program aktif. |
| 2 | Grafik Tren Donasi Bulanan | Grafik Garis / Batang | Menampilkan perbandingan perolehan dana wakaf dan infaq dari bulan ke bulan. |
| 3 | Rekapitulasi Capaian Program | Tabel Ringkas | Menampilkan perbandingan target dana, dana terkumpul, dan dana tersalurkan untuk setiap program. |
| 4 | Berkas Ekspor Laporan Donasi | Berkas `.csv` / `.xlsx` | Berisi rincian transaksi per periode tanggal (kode *invoice*, tanggal, nama wakif, program, metode bayar, status, dan nominal). |

f) Rancangan Output Data Penyaluran Dana (*Disbursement*) dan *Audit Log*

Keluaran ini digunakan oleh pihak internal yayasan untuk mengawasi riwayat pencairan dana per program sekaligus melacak jejak perubahan data penting melalui catatan aktivitas admin (*audit log*). Rincian komponen keluarannya disajikan pada Tabel 4. 7.

Tabel 4. 7 Rancangan Output Data Penyaluran Dana (Disbursement) dan Audit Log

| No | Komponen Keluaran | Format Tampilan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | Daftar Penyaluran Dana | Tabel Data | Menampilkan tanggal pencairan, nama program sumber dana, uraian penggunaan, nominal pencairan, serta petugas pencatat. |
| 2 | Pratinjau Bukti Nota / Foto | Gambar / Dokumen | Menampilkan berkas lampiran kuitansi belanja atau foto penyerahan bantuan yang diunggah oleh admin. |
| 3 | Tabel *Audit Log* Aktivitas | Tabel Kronologis | Menampilkan waktu kejadian, nama pengguna/admin, jenis aksi (seperti verifikasi manual atau tambah penyaluran), dan alamat IP. |

8. Perancangan Input

Perancangan masukan (*input*) menggambarkan tata letak antarmuka (*wireframe*) halaman-halaman yang digunakan oleh wakif maupun admin yayasan untuk memasukkan data ke dalam sistem. Seluruh rancangan antarmuka dibuat menggunakan kerangka hitam-putih (*monochrome wireframe*) agar struktur navigasi, tata letak kolom formulir, dan penempatan tombol aksi dapat terlihat dengan jelas sebelum tahap implementasi kode program.

a) Rancangan Input Form Login

Halaman *login* berfungsi sebagai pintu masuk bagi wakif terdaftar maupun pengurus yayasan (admin) untuk mengakses layanan sesuai hak akses masing-masing. Pengguna dapat masuk menggunakan pasangan alamat email dan kata sandi, atau menggunakan tombol masuk cepat melalui akun *Google* (*Google OAuth*). Rancangan antarmuka halaman *login* ditunjukkan pada Gambar 4. 7.

![Rancangan Input Form Login](../assets/diagrams/07-wireframe-login.png)

Gambar 4. 7 Rancangan Input Form Login

b) Rancangan Input Halaman Beranda dan Kalkulator Wakaf

Halaman beranda publik dirancang untuk menampilkan informasi utama yayasan, kartu ringkasan capaian dana, daftar program wakaf dan infaq unggulan, serta fitur kalkulator simulasi wakaf/infaq pada bagian atas halaman. Melalui kalkulator tersebut, calon donatur dapat memilih jenis amal, memasukkan nominal rencana donasi, melihat estimasi manfaat penyaluran, lalu langsung melanjutkan ke formulir ikrar wakaf. Selain itu tersedia kolom pencarian dan penyaringan kategori program untuk memudahkan wakif menemukan program yang diinginkan. Rancangan antarmuka halaman beranda dan kalkulator wakaf ditunjukkan pada Gambar 4. 8.

![Rancangan Input Halaman Beranda dan Kalkulator Wakaf](../assets/diagrams/08-wireframe-beranda-kalkulator.png)

Gambar 4. 8 Rancangan Input Halaman Beranda dan Kalkulator Wakaf

c) Rancangan Input Formulir Ikrar Donasi Wakaf dan Infaq

Halaman detail program memuat informasi lengkap mengenai progres pembangunan atau penyaluran program di sisi kiri, serta formulir ikrar donasi wakaf dan infaq di sisi kanan. Pada formulir ini, wakif dapat memilih tombol nominal cepat atau mengetikkan nominal donasi sendiri (minimal Rp10.000), mengisi nama lengkap, keterangan wakaf atas nama orang tua/keluarga, alamat email, nomor WhatsApp, opsi sembunyikan nama (*Hamba Allah*), serta menuliskan doa dan menyetujui kalimat ikrar wakaf sebelum menekan tombol pembayaran otomatis *Midtrans Snap*. Rancangan antarmuka halaman detail program dan formulir ikrar donasi ditunjukkan pada Gambar 4. 9.

![Rancangan Input Formulir Ikrar Donasi Wakaf dan Infaq](../assets/diagrams/09-wireframe-detail-program-donasi.png)

Gambar 4. 9 Rancangan Input Formulir Ikrar Donasi Wakaf dan Infaq

d) Rancangan Tampilan Status Pembayaran dan Sertifikat *QR Code*

Halaman status pembayaran ditampilkan setelah wakif menyelesaikan proses transaksi maupun ketika wakif memeriksa kembali kode *invoice* donasinya. Sisi kiri halaman menampilkan rincian bukti transaksi beserta tombol unduh kuitansi resmi dan sertifikat wakaf dalam format PDF, sedangkan sisi kanan menampilkan pratinjau sertifikat ikrar wakaf digital yang dilengkapi *QR Code* untuk verifikasi keaslian dokumen secara terbuka. Rancangan tampilan halaman status pembayaran dan sertifikat *QR Code* ditunjukkan pada Gambar 4. 10.

![Rancangan Tampilan Status Pembayaran dan Sertifikat QR Code](../assets/diagrams/10-wireframe-status-sertifikat-qr.png)

Gambar 4. 10 Rancangan Tampilan Status Pembayaran dan Sertifikat QR Code

e) Rancangan Tampilan Buku Besar Transparansi Publik

Halaman buku besar transparansi publik (*public ledger*) dirancang agar masyarakat dan wakif dapat menelusuri setiap dana masuk dan dana keluar secara terbuka. Pengguna dapat menyaring data berdasarkan tab arus kas, memilih program wakaf tertentu, atau mencari kode referensi transaksi melalui kolom pencarian untuk memeriksa nominal serta bukti penyaluran dana yang telah diunggah oleh pengurus yayasan. Rancangan tampilan halaman buku besar transparansi publik ditunjukkan pada Gambar 4. 11.

![Rancangan Tampilan Buku Besar Transparansi Publik](../assets/diagrams/11-wireframe-buku-besar-transparansi.png)

Gambar 4. 11 Rancangan Tampilan Buku Besar Transparansi Publik

f) Rancangan Input Dasbor Wakif dan Klaim Donasi Tamu

Halaman dasbor wakif menyediakan ringkasan kontribusi donatur beserta fitur klaim donasi tamu (*guest donation claim*). Apabila seorang wakif sebelumnya pernah berdonasi tanpa masuk ke akun atau menyerahkan wakaf tunai melalui kantor yayasan, wakif cukup memasukkan kode *invoice* serta alamat email atau nomor telepon yang digunakan saat transaksi untuk menautkan donasi tersebut ke akun pribadinya. Rancangan antarmuka dasbor wakif dan klaim donasi tamu ditunjukkan pada Gambar 4. 12.

![Rancangan Input Dasbor Wakif dan Klaim Donasi Tamu](../assets/diagrams/12-wireframe-dasbor-wakif-klaim.png)

Gambar 4. 12 Rancangan Input Dasbor Wakif dan Klaim Donasi Tamu

g) Rancangan Input Manajemen Program Wakaf dan Infaq (Admin)

Halaman manajemen program pada panel admin digunakan oleh pengurus yayasan untuk menambahkan program penghimpunan baru maupun memperbarui data program yang sedang berjalan. Komponen masukan yang tersedia meliputi judul program, pilihan kategori, pengaturan status aktif/unggulan, nominal target dana, batas waktu penggalangan, unggah foto poster utama, serta deskripsi rincian peruntukan dana. Di bagian bawah formulir ditampilkan tabel daftar program terdaftar untuk memudahkan proses pemantauan dan penyuntingan data. Rancangan antarmuka manajemen program wakaf dan infaq ditunjukkan pada Gambar 4. 13.

![Rancangan Input Manajemen Program Wakaf dan Infaq](../assets/diagrams/13-wireframe-admin-program.png)

Gambar 4. 13 Rancangan Input Manajemen Program Wakaf dan Infaq

h) Rancangan Input Pencatatan Donasi Offline dan Penyaluran Dana (Admin)

Halaman ini memuat dua formulir operasional utama bagi bendahara dan admin yayasan, yaitu formulir pencatatan donasi manual (*offline*) bagi wakif yang menyerahkan dana secara tunai atau transfer langsung ke rekening bank yayasan, serta formulir pencatatan penyaluran dana (*disbursement*) ketika dana program dicairkan untuk kegiatan pembangunan atau bantuan pendidikan. Setiap pencatatan disertai fitur unggah bukti setor atau nota penggunaan dana dan secara otomatis tercatat pada tabel riwayat transaksi serta *audit log* di bagian bawah halaman. Rancangan antarmuka pencatatan donasi *offline* dan penyaluran dana ditunjukkan pada Gambar 4. 14.

![Rancangan Input Pencatatan Donasi Offline dan Penyaluran Dana](../assets/diagrams/14-wireframe-admin-donasi-penyaluran.png)

Gambar 4. 14 Rancangan Input Pencatatan Donasi Offline dan Penyaluran Dana


### 4.2.3. Implementasi Sistem

Tahap implementasi sistem merupakan proses menerjemahkan rancangan alur kerja, struktur basis data, dan rancangan antarmuka (*wireframe*) yang telah disusun sebelumnya ke dalam bentuk aplikasi web yang siap dioperasikan oleh Yayasan Wakaf Islam Al-Fikri Riau. Sistem dibangun menggunakan *Framework* Laravel 13 pada sisi server (*back-end*) yang dipadukan dengan pustaka Inertia.js, React.js, dan Tailwind CSS pada sisi tampilan pengguna (*front-end*), serta menggunakan MySQL sebagai sistem manajemen basis data relasional.

1. Lingkungan Implementasi Perangkat Keras dan Perangkat Lunak

Pembangunan serta pengujian aplikasi dilaksanakan menggunakan perangkat komputer kerja yang mendukung jalannya server pengembangan lokal dan pengujian peramban web. Rincian spesifikasi perangkat keras (*hardware*) dan perangkat lunak (*software*) yang digunakan selama tahap implementasi disajikan pada Tabel 4. 8.

Tabel 4. 8 Spesifikasi Lingkungan Perangkat Keras dan Perangkat Lunak Implementasi

| No | Kategori | Komponen / Perangkat | Spesifikasi yang Digunakan |
| :---: | :--- | :--- | :--- |
| 1 | Perangkat Keras | Prosesor (*CPU*) | Prosesor Multi-Core 64-bit |
| 2 | Perangkat Keras | Memori Utama (*RAM*) | 16 GB DDR4 / DDR5 |
| 3 | Perangkat Keras | Media Penyimpanan | *Solid State Drive* (SSD) NVMe |
| 4 | Perangkat Keras | Layar Monitor | Resolusi *Full HD* (1920 x 1080 piksel) |
| 5 | Perangkat Lunak | Sistem Operasi | Microsoft Windows 11 64-bit |
| 6 | Perangkat Lunak | Lingkungan Server Lokal | Laravel Herd (*Nginx Web Server* & PHP 8.5) |
| 7 | Perangkat Lunak | Kerangka Kerja *Back-End* | Laravel *Framework* 13 |
| 8 | Perangkat Lunak | Pustaka Antarmuka *Front-End* | React.js 19, Inertia.js, Tailwind CSS 4, dan Vite |
| 9 | Perangkat Lunak | Manajemen Basis Data | MySQL 8.0 |
| 10 | Perangkat Lunak | Layanan Pembayaran Daring | *Midtrans Payment Gateway* (*Snap Sandbox/Demo*) |
| 11 | Perangkat Lunak | Editor Kode & Peramban Uji | Visual Studio Code & Google Chrome |

2. Implementasi Antarmuka Sistem

Hasil implementasi antarmuka aplikasi disajikan secara berurutan mulai dari halaman layanan publik bagi masyarakat dan calon wakif, halaman autentikasi dan dasbor portofolio wakif, hingga halaman panel administrasi bagi pengurus Badan Wakaf Al-Fikri dan Unit Pengumpul Zakat (UPZ) Yayasan Wakaf Islam Al-Fikri Riau.

a) Implementasi Halaman Beranda Publik

Halaman beranda merupakan tampilan utama yang dilihat oleh masyarakat saat mengakses portal resmi Badan Wakaf Al-Fikri Riau. Bagian atas halaman menampilkan bilah navigasi utama (Program, Transparansi, Tentang Kami, Kontak, Layanan, Aktivitas, Masuk, dan tombol Donasi Sekarang), diikuti spanduk utama (*hero banner*) kampanye wakaf sarana pendidikan *Islamic Green School*, kaligrafi basmalah, serta pita berjalan (*ticker*) yang menampilkan setoran wakaf dan infaq terbaru secara langsung. Tampilan hasil implementasi halaman beranda publik ditunjukkan pada Gambar 4. 15.

![Implementasi Halaman Beranda Publik](../assets/screenshots/01-halaman-beranda.png)

Gambar 4. 15 Implementasi Halaman Beranda Publik

b) Implementasi Halaman Katalog Program Wakaf dan Infaq

Halaman katalog program (`/program`) menyajikan seluruh program penghimpunan wakaf dan infaq yang sedang berjalan di lingkungan Yayasan Wakaf Islam Al-Fikri Riau. Pada halaman ini, calon wakif dapat menyaring program berdasarkan kartu kategori (Semua Program, Mendesak, Infrastruktur & *Green School*, Pendidikan & Al-Qur'an, Wakaf Produktif, serta Infaq & Sosial), memfilter jenis akad (Semua Akad, Wakaf, atau Infaq), maupun mengetikkan kata kunci pada kolom pencarian. Tampilan hasil implementasi halaman katalog program ditunjukkan pada Gambar 4. 16.

![Implementasi Halaman Katalog Program Wakaf dan Infaq](../assets/screenshots/02-katalog-program.png)

Gambar 4. 16 Implementasi Halaman Katalog Program Wakaf dan Infaq

c) Implementasi Halaman Detail Program dan Pilihan Paket Wakaf

Apabila calon donatur memilih salah satu program pada katalog, sistem menampilkan halaman detail program (`/program/{slug}`) sebagaimana terlihat pada Gambar 4. 17 untuk program Pembangunan Ruang Kelas & Masjid *Islamic Green School* Al-Fikri. Sisi kiri halaman memuat ilustrasi dokumentasi program, label jenis akad dan unit penerima manfaat, serta tiga tab informasi (Rincian Program, Kabar Penyaluran, dan Wakif & Doa). Sementara itu, sisi kanan halaman menampilkan nominal dana terhimpun (Rp60.000.000 dari target Rp850.000.000), sisa hari penggalangan, daftar kartu paket nominal wakaf (seperti paket 1 $\text{m}^2$ ruang belajar Rp350.000 atau paket 5 sak semen Rp425.000), kolom pengisian nominal bebas minimal Rp25.000, serta tombol untuk melanjutkan ikrar wakaf.

![Implementasi Halaman Detail Program dan Pilihan Paket Wakaf](../assets/screenshots/03-detail-program-ikrar.png)

Gambar 4. 17 Implementasi Halaman Detail Program dan Pilihan Paket Wakaf

d) Implementasi Halaman Bukti Status Setoran Wakaf

Setelah donatur menyelesaikan pengisian formulir ikrar dan melakukan pembayaran, sistem mengarahkan pengguna ke halaman rincian status setoran (`/donasi/{code}`). Pada contoh transaksi nomor referensi `AF-2611-000104` yang berstatus *Lunas Terverifikasi*, halaman ini menampilkan rincian program tujuan, nama wakif (`H. Ahmad Fauzi`), keterangan wakaf atas nama (`Almarhum H. Sulaiman bin Abdul Karim`), serta total pembayaran sebesar Rp35.000.000. Di bawah tabel rincian tersedia tombol untuk mengunduh sertifikat dalam format gambar resolusi tinggi (PNG HD), mengunduh kuitansi resmi, serta mencetak dokumen PDF satu lembar. Tampilan halaman bukti status setoran wakaf ditunjukkan pada Gambar 4. 18.

![Implementasi Halaman Bukti Status Setoran Wakaf](../assets/screenshots/04-status-setoran-donasi.png)

Gambar 4. 18 Implementasi Halaman Bukti Status Setoran Wakaf

e) Implementasi Sertifikat Apresiasi Wakaf Digital Ber-*QR Code*

Pada bagian bawah halaman bukti setoran yang telah lunas, sistem secara otomatis merender pratinjau Sertifikat Apresiasi Wakaf resmi dari Badan Wakaf Al-Fikri — Yayasan Wakaf Islam Al-Fikri Riau. Sertifikat ini memuat nomor registrasi dokumen (`SAW/BW-AF/2026/000104`), nama penerima pahala wakaf beserta nama wakif penyetor, nilai pokok wakaf yang diterima utuh 100%, nama program peruntukan, serta *QR Code* verifikasi keaslian dokumen di bagian tengah bawah. Tampilan hasil implementasi sertifikat wakaf digital ber-*QR Code* ditunjukkan pada Gambar 4. 19.

![Implementasi Sertifikat Apresiasi Wakaf Digital Ber-QR Code](../assets/screenshots/05-sertifikat-wakaf-qr.png)

Gambar 4. 19 Implementasi Sertifikat Apresiasi Wakaf Digital Ber-QR Code

f) Implementasi Halaman Laporan Pengelolaan dan Penyaluran Dana (Transparansi Publik)

Halaman transparansi publik (`/transparansi`) dirancang sebagai buku besar terbuka yang memisahkan pembukuan pokok dana wakaf (aset pendidikan tetap) dan dana infaq sosial (disalurkan melalui UPZ Al-Fikri). Bagian atas halaman menampilkan empat indikator akumulasi (Dana Terhimpun Rp110 Jt, Telah Disalurkan Rp33 Jt, Saldo Dikelola Rp77 Jt, dan Partisipasi 6 Wakif), diikuti grafik penghimpunan wakaf dan infaq per bulan, persentase pemisahan pos dana syariah, serta tabel mutasi kas masuk dan bukti penyaluran dana di bagian bawahnya. Tampilan halaman laporan transparansi publik ditunjukkan pada Gambar 4. 20.

![Implementasi Halaman Laporan Pengelolaan dan Penyaluran Dana](../assets/screenshots/06-transparansi-dana.png)

Gambar 4. 20 Implementasi Halaman Laporan Pengelolaan dan Penyaluran Dana

g) Implementasi Halaman Cek Status Donasi dan Bukti Setoran

Bagi wakif yang berdonasi tanpa membuat akun (*guest donor*) dan ingin memeriksa kembali status setoran atau mengunduh ulang sertifikat wakafnya, sistem menyediakan halaman cek status donasi (`/cek-donasi`). Untuk menjaga pelindungan data pribadi donatur, halaman ini mewajibkan pengguna memasukkan kombinasi Nomor Referensi *Invoice* sekaligus Nomor WhatsApp yang terdaftar saat bertransaksi sebelum menampilkan rincian bukti setoran. Tampilan halaman cek status donasi ditunjukkan pada Gambar 4. 21.

![Implementasi Halaman Cek Status Donasi dan Bukti Setoran](../assets/screenshots/07-cek-status-donasi.png)

Gambar 4. 21 Implementasi Halaman Cek Status Donasi dan Bukti Setoran

h) Implementasi Halaman Masuk Pengguna (*Login*)

Halaman masuk pengguna (`/login`) digunakan oleh wakif terdaftar maupun pengurus internal yayasan untuk masuk ke dasbor sesuai hak akses masing-masing. Sisi kiri halaman menampilkan identitas resmi Badan Wakaf Al-Fikri beserta ringkasan manfaat akun wakif, sedangkan sisi kanan memuat formulir masukan alamat email, kata sandi, tautan lupa kata sandi, kotak centang pengingat sesi masuk, serta tombol masuk ke akun. Tampilan hasil implementasi halaman masuk pengguna ditunjukkan pada Gambar 4. 22.

![Implementasi Halaman Masuk Pengguna](../assets/screenshots/08-halaman-login.png)

Gambar 4. 22 Implementasi Halaman Masuk Pengguna

i) Implementasi Halaman Dasbor Wakif dan Tautkan Donasi Tamu

Ketika pengguna masuk menggunakan akun berperan *Wakif / Donatur* (`H. Ahmad Fauzi`), sistem menampilkan halaman dasbor portofolio wakif (`/dashboard`). Halaman ini menyajikan empat kartu ringkasan kontribusi (Wakaf Terverifikasi, Infaq Pendidikan, Sertifikat Wakaf Terbit, dan Total Transaksi Tercatat), daftar riwayat transaksi lengkap dengan penyaring status (*Semua*, *Lunas*, *Menunggu*) beserta tombol *Lihat Bukti*, serta formulir **Tautkan Donasi Tanpa Login** di sisi kanan untuk mengklaim transaksi lama ke dalam portofolio akun wakif. Tampilan halaman dasbor wakif ditunjukkan pada Gambar 4. 23.

![Implementasi Halaman Dasbor Wakif dan Tautkan Donasi Tamu](../assets/screenshots/09-dasbor-wakif.png)

Gambar 4. 23 Implementasi Halaman Dasbor Wakif dan Tautkan Donasi Tamu

j) Implementasi Halaman Ringkasan Operasional, Analitik, dan Buku Besar Admin

Pengurus yang masuk dengan peran *Super Admin*, *Admin Keuangan*, *Admin Konten*, maupun *Auditor* diarahkan ke halaman utama panel pengurus (`/admin`). Sebagaimana terlihat pada Gambar 4. 24, halaman ini menampilkan bilah navigasi samping di sisi kiri serta ruang kerja utama di sisi kanan yang memuat tombol ekspor laporan cepat (*Export Buku Besar .xls*, *Donasi .xls*, *Penyaluran .xls*, dan *Cetak PDF*), empat kartu indikator kas yayasan, grafik garis tren penghimpunan dan penyaluran dana, serta diagram lingkaran proporsi kanal pembayaran (*QRIS Otomatis*, *Virtual Account Bank*, dan *Setoran Tunai Sekretariat*).

![Implementasi Halaman Ringkasan Operasional, Analitik, dan Buku Besar Admin](../assets/screenshots/10-admin-dasbor-analitik.png)

Gambar 4. 24 Implementasi Halaman Ringkasan Operasional, Analitik, dan Buku Besar Admin

k) Implementasi Halaman Manajemen Program, Paket Nominal, dan Kabar

Pengelolaan seluruh program wakaf dan infaq dilakukan melalui menu **Program & Paket** (`/admin/program`). Pada halaman ini, *Super Admin* dan *Admin Konten* dapat menambahkan program baru, mencari dan menyaring program berdasarkan akad maupun status, mengubah rincian program beserta paket nominalnya (*Edit Program & Paket*), mempublikasikan pembaruan progres pembangunan di lapangan (*Kelola Kabar*), menduplikasi program, serta mengekspor daftar capaian program ke format Excel atau CSV. Tampilan halaman manajemen program ditunjukkan pada Gambar 4. 25.

![Implementasi Halaman Manajemen Program, Paket Nominal, dan Kabar](../assets/screenshots/11-admin-manajemen-program.png)

Gambar 4. 25 Implementasi Halaman Manajemen Program, Paket Nominal, dan Kabar

l) Implementasi Halaman Manajemen Donasi, Verifikasi, dan Data Wakif

Menu **Donasi & Verifikasi** (`/admin/donasi`) digunakan oleh *Super Admin* dan *Admin Keuangan* untuk memantau seluruh transaksi yang masuk, baik dari pembayaran otomatis *QRIS* dan *Virtual Account* maupun setoran langsung di sekretariat yayasan. Pengurus dapat menyetujui verifikasi pembayaran yang masih berstatus *Menunggu*, mencatat setoran tunai/offline baru melalui tombol **+ Catat Donasi Offline / Tunai**, melihat direktori basis data wakif pada tab kedua, serta mengunduh rekapitulasi transaksi dalam format Excel (`.xls`) atau CSV. Tampilan halaman manajemen donasi ditunjukkan pada Gambar 4. 26.

![Implementasi Halaman Manajemen Donasi, Verifikasi, dan Data Wakif](../assets/screenshots/12-admin-manajemen-donasi.png)

Gambar 4. 26 Implementasi Halaman Manajemen Donasi, Verifikasi, dan Data Wakif

m) Implementasi Halaman Penyaluran Dana, Dokumentasi BAST/LPJ, dan Buku Besar

Setiap pencairan dana wakaf maupun infaq ke unit penerima manfaat dicatat melalui menu **Penyaluran & Buku Besar** (`/admin/penyaluran`). Bagian atas halaman memperlihatkan saldo siap salur yang dipisahkan secara ketat antara **Pos Dana Wakaf** (Rp60.000.000) dan **Pos Dana Infaq** (Rp17.000.000) beserta grafik distribusi penyaluran per unit penerima manfaat. Di bagian bawahnya ditampilkan daftar riwayat pencairan lengkap dengan nomor dokumen BAST/LPJ, nilai penyaluran, serta lampiran foto dokumentasi penyerahan bantuan yang otomatis tampil pada halaman transparansi publik. Tampilan halaman penyaluran dana ditunjukkan pada Gambar 4. 27.

![Implementasi Halaman Penyaluran Dana, Dokumentasi BAST/LPJ, dan Buku Besar](../assets/screenshots/13-admin-penyaluran-dana.png)

Gambar 4. 27 Implementasi Halaman Penyaluran Dana, Dokumentasi BAST/LPJ, dan Buku Besar

n) Implementasi Halaman Manajemen Banner Beranda dan Tanya Jawab (FAQ)

Pembaruan konten visual pada halaman depan portal dikelola melalui menu **Konten Beranda & FAQ** (`/admin/cms`). Melalui halaman ini, pengurus bagian humas dan konten dapat menambahkan, mengubah urutan, atau menghapus *slide* spanduk kampanye pada beranda serta memperbarui daftar pertanyaan dan jawaban resmi (*Frequently Asked Questions*) seputar tata cara wakaf dan infaq di Yayasan Wakaf Islam Al-Fikri Riau. Tampilan halaman manajemen banner dan FAQ ditunjukkan pada Gambar 4. 28.

![Implementasi Halaman Manajemen Banner Beranda dan Tanya Jawab FAQ](../assets/screenshots/14-admin-manajemen-cms.png)

Gambar 4. 28 Implementasi Halaman Manajemen Banner Beranda dan Tanya Jawab FAQ

o) Implementasi Halaman Manajemen Pengurus, Hak Akses, dan Audit Log

Pengaturan akun pengurus beserta pembagian wewenang *Role-Based Access Control* (RBAC) dikelola khusus oleh *Super Admin* melalui menu **Pengurus & Audit Log** (`/admin/pengguna`). Halaman ini menampilkan daftar akun pengguna beserta peran dan cakupan modul yang diizinkan (mulai dari *Super Admin* yang mengakses seluruh 7 modul, *Admin Keuangan*, *Admin Konten*, *Auditor* dengan akses baca saja, hingga *Wakif / Donatur*), serta menyediakan tab **Audit Log** untuk menelusuri jejak waktu dan pelaku setiap perubahan data sensitif. Tampilan halaman manajemen pengurus dan hak akses ditunjukkan pada Gambar 4. 29.

![Implementasi Halaman Manajemen Pengurus, Hak Akses, dan Audit Log](../assets/screenshots/15-admin-pengurus-audit-log.png)

Gambar 4. 29 Implementasi Halaman Manajemen Pengurus, Hak Akses, dan Audit Log

p) Implementasi Halaman Pengaturan Identitas Lembaga, Rekening, dan Akad

Konfigurasi data kelembagaan Yayasan Wakaf Islam Al-Fikri Riau dikelola pada menu **Pengaturan Lembaga** (`/admin/pengaturan`). Halaman ini terbagi menjadi tiga tab pengaturan, yaitu tab **Identitas & Legalitas** (memuat nama resmi yayasan, unit nazhir Badan Wakaf Al-Fikri, nomor SK Kemendikdasmen, nomor SK Kemenkumham RI `AHU-6809.AH.01.04.TAHUN 2011`, nomor layanan sekretariat, dan alamat kampus), tab **Rekening Bank Resmi** untuk mengelola daftar rekening penampungan wakaf dan infaq, serta tab **Ikrar & Template WA** untuk mengatur teks lafaz ikrar wakaf digital. Tampilan halaman pengaturan lembaga ditunjukkan pada Gambar 4. 30.

![Implementasi Halaman Pengaturan Identitas Lembaga, Rekening, dan Akad](../assets/screenshots/16-admin-pengaturan-lembaga.png)

Gambar 4. 30 Implementasi Halaman Pengaturan Identitas Lembaga, Rekening, dan Akad

---

### 4.2.4. Pengujian Sistem

Pengujian sistem dilakukan untuk memastikan bahwa seluruh fungsi pada Sistem Informasi Manajemen Wakaf dan Infaq Yayasan Wakaf Islam Al-Fikri Riau telah berjalan sesuai dengan spesifikasi kebutuhan yang dirancang serta bebas dari kesalahan logika operasional. Tahap pengujian dibagi menjadi dua metode, yaitu pengujian fungsional menggunakan metode *Black-Box Testing* [18] dan pengujian penerimaan pengguna (*User Acceptance Testing* / UAT) menggunakan kuesioner berskala Likert [19].

1. Pengujian Fungsional (*Black-Box Testing*)

Pengujian *Black-Box* dilakukan dengan menguji 27 skenario fungsional yang mencakup lima kelompok modul utama aplikasi, baik menggunakan masukan data yang benar (skenario normal) maupun masukan data yang tidak lengkap atau tidak sah (skenario validasi batas dan keamanan hak akses). Rincian hasil pengujian *Black-Box* disajikan pada Tabel 4. 9 sampai dengan Tabel 4. 13.

Tabel 4. 9 Hasil Pengujian Black-Box Modul Halaman Publik, Katalog Program, dan Transparansi

| Kode Uji | Skenario Pengujian | Data Masukan | Hasil yang Diharapkan | Hasil Pengamatan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| BB-01 | Menampilkan halaman beranda, statistik penghimpunan, dan *ticker* donasi terbaru | Mengakses alamat utama portal (`/`) | Sistem menampilkan *banner* kampanye, pita setoran terbaru, dan daftar program unggulan. | Seluruh komponen beranda dan data capaian tampil dengan benar. | Valid |
| BB-02 | Menyaring daftar program berdasarkan kategori dan jenis akad (Wakaf / Infaq) | Memilih filter akad `Wakaf` atau kategori `Mendesak` pada halaman `/program` | Daftar kartu program hanya menampilkan program yang sesuai dengan filter yang dipilih. | Kartu program tersaring secara tepat tanpa memuat ulang seluruh halaman. | Valid |
| BB-03 | Mencari program wakaf atau infaq berdasarkan kata kunci judul | Mengetikkan kata kunci `"Mushaf"` pada kolom pencarian katalog program | Sistem menampilkan program *Wakaf Mushaf Al-Qur'an & Sarana Halaqah Tahfidz Siswa*. | Program yang relevan tampil sesuai kata kunci pencarian. | Valid |
| BB-04 | Menampilkan rincian program, daftar paket nominal, kabar penyaluran, dan daftar doa wakif | Mengakses halaman detail program `/program/pembangunan-masjid-green-school` | Sistem menampilkan rincian alokasi dana, 2 kabar penyaluran, daftar wakif, dan pilihan paket. | Seluruh tab informasi dan pilihan paket nominal tampil lengkap. | Valid |
| BB-05 | Menampilkan buku besar transparansi publik dan pemisahan pos dana Wakaf serta Infaq | Mengakses halaman `/transparansi` | Sistem menampilkan grafik bulanan, pemisahan saldo pos Wakaf dan Infaq, serta riwayat penyaluran. | Data akumulasi kas masuk, kas keluar, dan bukti BAST/LPJ tampil akurat. | Valid |

Tabel 4. 10 Hasil Pengujian Black-Box Modul Transaksi Donasi Wakaf, Infaq, dan Sertifikat QR Code

| Kode Uji | Skenario Pengujian | Data Masukan | Hasil yang Diharapkan | Hasil Pengamatan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| BB-06 | Membuat transaksi donasi baru dengan memilih paket nominal atau mengisi nominal memenuhi batas minimum | Memilih paket Rp425.000, mengisi nama wakif, nomor WhatsApp, atas nama, doa, dan kanal QRIS | Sistem menyimpan transaksi baru berstatus menunggu pembayaran dan menerbitkan kode *invoice* unik. | Transaksi berhasil dibuat dan pengguna diarahkan ke halaman instruksi pembayaran. | Valid |
| BB-07 | Menolak pengiriman formulir donasi apabila nominal di bawah batas minimum (Rp25.000) | Mengisi nominal bebas sebesar Rp5.000 lalu menekan tombol lanjutkan wakaf | Sistem menolak pengiriman formulir dan menampilkan peringatan batas minimum donasi. | Pesan peringatan tampil dan transaksi tidak disimpan ke basis data. | Valid |
| BB-08 | Menyamarkan nama wakif pada daftar publik apabila opsi donasi anonim (*Hamba Allah*) diaktifkan | Mengaktifkan pilihan sembunyikan nama (*Hamba Allah*) saat mengisi ikrar donasi | Nama asli tetap tersimpan untuk arsip nazhir, tetapi tampilan publik menampilkan label *Hamba Allah*. | Daftar wakif publik dan pita beranda menampilkan nama *Hamba Allah*. | Valid |
| BB-09 | Pembaruan status pembayaran menjadi Lunas (*Paid*) dan penambahan saldo capaian program otomatis | Konfirmasi pelunasan transaksi `AF-2611-000104` senilai Rp35.000.000 | Status donasi berubah menjadi *Lunas Terverifikasi*, saldo program bertambah, dan nomor sertifikat terbit. | Status berubah menjadi Lunas dan sertifikat `SAW/BW-AF/2026/000104` otomatis terbentuk. | Valid |
| BB-10 | Menampilkan dan mengunduh Sertifikat Apresiasi Wakaf ber-*QR Code* serta kuitansi pembayaran | Menekan tombol *Unduh Sertifikat (PNG HD)* dan *Cetak PDF* pada halaman `/donasi/01J9AFDEMO01` | Sistem menghasilkan berkas sertifikat wakaf lengkap dengan *QR Code* verifikasi dan kuitansi resmi. | Sertifikat ber-*QR Code* dan kuitansi berhasil diunduh dengan tata letak rapi. | Valid |
| BB-11 | Memeriksa status donasi tamu secara aman pada halaman `/cek-donasi` menggunakan kombinasi *Invoice* dan Nomor WhatsApp | Memasukkan kode `AF-2611-000104` dan nomor WhatsApp terdaftar `081234567890` | Sistem memverifikasi kecocokan kedua data lalu membuka halaman bukti setoran dan sertifikat. | Bukti setoran terbuka saat nomor cocok dan ditolak apabila nomor WhatsApp salah. | Valid |

Tabel 4. 11 Hasil Pengujian Black-Box Modul Autentikasi, Dasbor Wakif, dan Klaim Donasi Tamu

| Kode Uji | Skenario Pengujian | Data Masukan | Hasil yang Diharapkan | Hasil Pengamatan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| BB-12 | Masuk ke sistem menggunakan akun terdaftar yang valid | Email `wakif@alfikririau.sch.id` dan kata sandi yang benar pada halaman `/login` | Sistem mengautentikasi sesi pengguna dan mengarahkan ke halaman sesuai perannya (`/dashboard`). | Pengguna berhasil masuk ke halaman Dasbor Portofolio Wakif. | Valid |
| BB-13 | Menolak proses *login* apabila kata sandi atau alamat email tidak sesuai | Email terdaftar disertai kata sandi yang salah | Sistem menolak akses masuk dan menampilkan pesan kesalahan kredensial pada layar *login*. | Akses ditolak dan pesan peringatan kesalahan tampil dengan jelas. | Valid |
| BB-14 | Menampilkan ringkasan kontribusi pribadi dan menyaring riwayat transaksi pada Dasbor Wakif | Memilih tab *Lunas* dan *Menunggu* pada halaman `/dashboard` | Sistem menampilkan akumulasi wakaf/infaq pribadi serta menyaring daftar transaksi sesuai status. | Kartu ringkasan dan daftar riwayat transaksi tersaring dengan benar. | Valid |
| BB-15 | Menautkan transaksi donasi tanpa login (*guest donation claim*) ke akun wakif terdaftar | Memasukkan Nomor *Invoice* dan Nomor WhatsApp yang cocok pada formulir *Tautkan Donasi Tanpa Login* | Sistem mengaitkan transaksi tersebut ke ID akun wakif dan menambahkannya ke daftar portofolio. | Transaksi tamu berhasil ditautkan dan tampil pada riwayat wakif. | Valid |
| BB-16 | Menolak klaim donasi tamu apabila nomor WhatsApp tidak cocok dengan data transaksi | Memasukkan Nomor *Invoice* valid tetapi Nomor WhatsApp berbeda | Sistem menolak proses penautan untuk mencegah pengambilalihan bukti donasi orang lain. | Penautan ditolak disertai pesan bahwa kombinasi data tidak sesuai. | Valid |

Tabel 4. 12 Hasil Pengujian Black-Box Modul Administrasi Program, Verifikasi Donasi, dan Penyaluran Dana

| Kode Uji | Skenario Pengujian | Data Masukan | Hasil yang Diharapkan | Hasil Pengamatan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| BB-17 | Menampilkan ringkasan analitik, grafik tren penghimpunan, dan proporsi kanal pembayaran pada Dasbor Admin | Mengakses `/admin` menggunakan akun pengurus | Sistem menampilkan 4 kartu kas utama, grafik tren waktu, serta diagram proporsi QRIS/VA/Tunai. | Seluruh indikator dan grafik analitik tampil sesuai data basis data. | Valid |
| BB-18 | Menambahkan dan memperbarui data program wakaf/infaq beserta paket nominal dan kabar penyaluran | Mengisi formulir tambah/ubah program dan kabar penyaluran pada `/admin/program` | Data program, paket nominal, dan kabar penyaluran tersimpan serta langsung tampil di halaman publik. | Perubahan data program dan kabar penyaluran berhasil disimpan. | Valid |
| BB-19 | Mencatat setoran donasi *offline*/tunai baru dan memverifikasi transaksi berstatus menunggu | Menekan tombol *+ Catat Donasi Offline / Tunai* serta tombol *Setujui* pada `/admin/donasi` | Donasi *offline* tersimpan berstatus lunas, saldo capaian program bertambah, dan sertifikat diterbitkan. | Transaksi berhasil diverifikasi dan saldo program langsung terbarui. | Valid |
| BB-20 | Mencatat penyaluran dana (*disbursement*) baru beserta unggah dokumentasi foto BAST/LPJ | Mengisi nominal pencairan, unit penerima, nomor dokumen BAST/LPJ, dan foto pada `/admin/penyaluran` | Catatan penyaluran tersimpan, saldo siap salur berkurang sesuai pos akad, dan tampil di buku besar publik. | Penyaluran berhasil dicatat dan saldo pos dana terpotong secara akurat. | Valid |
| BB-21 | Menolak pencatatan penyaluran dana apabila nominal pencairan melebihi sisa saldo siap salur pada pos akad | Mengisi nominal penyaluran Rp200.000.000 saat saldo siap salur Pos Dana Wakaf hanya Rp60.000.000 | Sistem menolak penyimpanan pencairan agar tidak terjadi saldo negatif maupun pencampuran pos akad. | Penyimpanan ditolak disertai peringatan bahwa nominal melebihi saldo tersedia. | Valid |
| BB-22 | Mengekspor laporan buku besar, data transaksi donasi, dan penyaluran dana ke format Excel (`.xls`) dan CSV | Menekan tombol *Export Excel (.xls)* dan *CSV* pada halaman `/admin` dan `/admin/donasi` | Peramban mengunduh berkas lembar kerja berisi rincian data yang sesuai dengan isi tabel sistem. | Berkas `.xls` dan `.csv` berhasil diunduh dan terbaca rapi di aplikasi pengolah angka. | Valid |

Tabel 4. 13 Hasil Pengujian Black-Box Modul Pengaturan Lembaga, Hak Akses RBAC, dan Audit Log

| Kode Uji | Skenario Pengujian | Data Masukan | Hasil yang Diharapkan | Hasil Pengamatan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| BB-23 | Mengelola banner kampanye beranda dan daftar tanya jawab (FAQ) pada modul CMS | Menambahkan atau mengubah *slide banner* dan butir FAQ pada `/admin/cms` | Perubahan *banner* dan FAQ tersimpan serta langsung diperbarui pada halaman publik. | Konten *banner* dan FAQ berhasil diperbarui tanpa kendala. | Valid |
| BB-24 | Memperbarui profil legalitas yayasan dan daftar rekening bank resmi | Mengubah data identitas lembaga atau rekening bank pada `/admin/pengaturan` | Data identitas lembaga dan nomor rekening resmi tersimpan di basis data. | Perubahan profil yayasan dan rekening bank berhasil disimpan. | Valid |
| BB-25 | Pembatasan hak akses modul berdasarkan peran pengguna (*Role-Based Access Control*) | Mengakses `/admin/pengguna` atau `/admin/pengaturan` menggunakan akun *Admin Keuangan* atau *Wakif* | Sistem memblokir akses ke modul di luar wewenang peran pengguna tersebut. | Akses ditolak secara otomatis sesuai matriks hak akses RBAC. | Valid |
| BB-26 | Pembatasan mode baca saja (*read-only*) bagi peran *Auditor (Pengawas)* | Masuk sebagai *Auditor* lalu mencoba mengubah atau menghapus data program/donasi | *Auditor* dapat melihat seluruh laporan dan *audit log*, tetapi permintaan ubah/hapus data ditolak. | Sistem menolak aksi perubahan data oleh akun *Auditor*. | Valid |
| BB-27 | Pencatatan otomatis jejak aktivitas pengurus pada tabel *Audit Log* | Melakukan aksi verifikasi donasi, pencatatan penyaluran, atau perubahan data pengurus | Sistem merekam waktu kejadian, nama aktor pengurus, jenis aksi, dan rincian perubahan pada `/admin/pengguna`. | Seluruh aktivitas penting pengurus tercatat secara kronologis pada tab *Audit Log*. | Valid |

Rekapitulasi tingkat keberhasilan pengujian *Black-Box* dari kelima kelompok modul di atas dirangkum pada Tabel 4. 14.

Tabel 4. 14 Rekapitulasi Hasil Pengujian Black-Box pada Seluruh Modul Sistem

| No | Kelompok Modul yang Diuji | Jumlah Skenario Uji | Berhasil (Valid) | Gagal (Tidak Valid) | Persentase Keberhasilan |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1 | Modul Halaman Publik, Katalog Program, dan Transparansi | 5 | 5 | 0 | 100% |
| 2 | Modul Transaksi Donasi Wakaf, Infaq, dan Sertifikat QR Code | 6 | 6 | 0 | 100% |
| 3 | Modul Autentikasi, Dasbor Wakif, dan Klaim Donasi Tamu | 5 | 5 | 0 | 100% |
| 4 | Modul Administrasi Program, Verifikasi Donasi, dan Penyaluran Dana | 6 | 6 | 0 | 100% |
| 5 | Modul Pengaturan Lembaga, Hak Akses RBAC, dan Audit Log | 5 | 5 | 0 | 100% |
| **Total** | **Seluruh Modul Sistem Informasi Manajemen Wakaf dan Infaq** | **27** | **27** | **0** | **100%** |

Berdasarkan Tabel 4. 14, seluruh 27 skenario pengujian *Black-Box* telah berjalan sesuai dengan hasil yang diharapkan dengan tingkat keberhasilan mencapai 100%.

2. Pengujian Penerimaan Pengguna (*User Acceptance Testing* / UAT)

Setelah seluruh fungsi sistem dinyatakan valid pada pengujian *Black-Box*, tahapan berikutnya adalah pengujian penerimaan pengguna (*User Acceptance Testing* / UAT) untuk mengukur tingkat kemudahan penggunaan, kesesuaian alur kerja, dan manfaat sistem bagi pemangku kepentingan di Yayasan Wakaf Islam Al-Fikri Riau. Pengujian ini melibatkan 5 orang responden yang mewakili setiap peran pengguna sistem, yaitu Ketua/Pimpinan Yayasan (*Super Admin*), Bendahara Badan Wakaf (*Admin Keuangan*), Staf Program dan Humas (*Admin Konten*), Dewan Pengawas (*Auditor*), serta perwakilan donatur (*Wakif*). Penilaian dilakukan menggunakan kuesioner berskala Likert 1 sampai 5 sebagaimana disajikan pada Tabel 4. 15 [19].

Tabel 4. 15 Bobot Skala Penilaian dan Kriteria Interpretasi User Acceptance Testing (UAT)

| Skor Skala | Kategori Penilaian Jawaban | Rentang Persentase Skor | Interpretasi Kelayakan |
| :---: | :--- | :---: | :--- |
| 5 | Sangat Setuju (SS) | 81% – 100% | Sangat Layak / Sangat Diterima |
| 4 | Setuju (S) | 61% – 80% | Layak / Diterima |
| 3 | Cukup Setuju (CS) | 41% – 60% | Cukup Layak |
| 2 | Tidak Setuju (TS) | 21% – 40% | Kurang Layak |
| 1 | Sangat Tidak Setuju (STS) | 0% – 20% | Tidak Layak |

Dengan jumlah responden sebanyak $N = 5$ orang dan bobot skor tertinggi sebesar 5 untuk setiap pernyataan, maka skor maksimal ideal untuk setiap butir pernyataan adalah $5 \times 5 = 25$ poin, sedangkan skor maksimal keseluruhan untuk 10 butir pernyataan adalah 250 poin. Hasil perhitungan penilaian kuesioner UAT dirinci pada Tabel 4. 16.

Tabel 4. 16 Hasil Perhitungan Kuesioner User Acceptance Testing (UAT)

| No | Pernyataan Evaluasi Penerimaan Pengguna | SS (5) | S (4) | CS (3) | TS (2) | STS (1) | Total Skor | Persentase |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | Tampilan antarmuka *website* bersih, responsif, dan susunan menu navigasinya mudah dipahami oleh pengurus maupun wakif. | 4 | 1 | 0 | 0 | 0 | 24 | 96,00% |
| 2 | Katalog program wakaf dan infaq menyajikan informasi target dana, progres capaian, dan paket nominal dengan jelas. | 5 | 0 | 0 | 0 | 0 | 25 | 100,00% |
| 3 | Alur pengisian ikrar wakaf digital dan pembayaran melalui *QRIS* maupun *Virtual Account* mempermudah wakif berdonasi tanpa perlu konfirmasi manual via WhatsApp. | 5 | 0 | 0 | 0 | 0 | 25 | 100,00% |
| 4 | Penerbitan Sertifikat Apresiasi Wakaf digital ber-*QR Code* dan kuitansi otomatis mempercepat penyerahan bukti sah kepada wakif. | 5 | 0 | 0 | 0 | 0 | 25 | 100,00% |
| 5 | Halaman Cek Status Donasi (`/cek-donasi`) dan fitur Tautkan Donasi Tanpa Login memudahkan wakif melacak riwayat amalnya dengan tetap menjaga privasi data. | 4 | 1 | 0 | 0 | 0 | 24 | 96,00% |
| 6 | Buku Besar Transparansi Publik (`/transparansi`) menampilkan pemisahan pos dana wakaf dan dana infaq beserta grafik capaian secara terbuka dan akuntabel. | 5 | 0 | 0 | 0 | 0 | 25 | 100,00% |
| 7 | Fitur verifikasi donasi dan pencatatan setoran *offline*/tunai pada panel admin membantu bendahara membukukan transaksi secara rapi. | 4 | 1 | 0 | 0 | 0 | 24 | 96,00% |
| 8 | Pencatatan penyaluran dana (*disbursement*) yang dilengkapi dokumentasi BAST/LPJ dan validasi sisa saldo per pos akad mencegah kesalahan alokasi dana. | 5 | 0 | 0 | 0 | 0 | 25 | 100,00% |
| 9 | Fitur ekspor laporan keuangan ke dalam berkas Excel (`.xls`) dan CSV mempercepat penyusunan laporan berkala pengurus yayasan. | 4 | 1 | 0 | 0 | 0 | 24 | 96,00% |
| 10 | Pembagian hak akses lima peran (*Super Admin*, *Admin Keuangan*, *Admin Konten*, *Auditor*, dan *Wakif*) beserta *Audit Log* sudah sesuai dengan struktur kerja yayasan. | 4 | 1 | 0 | 0 | 0 | 24 | 96,00% |
| **Total** | **Rata-Rata Hasil Evaluasi Penerimaan Pengguna (UAT)** | **45** | **5** | **0** | **0** | **0** | **245 / 250** | **98,00%** |

Berdasarkan hasil perhitungan pada Tabel 4. 16, diperoleh total skor sebesar 245 dari skor maksimal 250 poin atau setara dengan nilai rata-rata persentase sebesar **98,00%**. Mengacu pada kriteria interpretasi di Tabel 4. 15, angka 98,00% berada pada rentang 81% – 100% dengan kategori **Sangat Layak / Sangat Diterima**. Para responden memberikan apresiasi tertinggi (100%) pada kejelasan katalog paket program, kemudahan transaksi donasi daring, penerbitan sertifikat wakaf digital ber-*QR Code*, serta transparansi pemisahan pos dana wakaf dan infaq pada buku besar publik.

3. Evaluasi Ketercapaian Tujuan Kerja Praktek

Sebagai penutup pembahasan pada Bab IV, dilakukan evaluasi kesesuaian antara rumusan masalah yang telah ditetapkan pada Bab I dengan modul implementasi serta hasil pengujian yang telah dicapai. Ringkasan evaluasi ketercapaian tersebut disajikan pada Tabel 4. 17.

Tabel 4. 17 Evaluasi Ketercapaian Rumusan Masalah terhadap Implementasi dan Pengujian Sistem

| No | Rumusan Masalah Kerja Praktek (Bab I) | Modul & Fitur Penyelesaian pada Bab IV | Bukti Implementasi & Pengujian | Status Capaian |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Merancang dan membangun sistem informasi manajemen wakaf dan infaq berbasis *website* yang mengintegrasikan katalog program dengan pembayaran daring otomatis serta pencatatan donasi *offline*. | Modul Beranda, Katalog Program, Detail Program & Ikrar Wakaf, Pembayaran QRIS/VA, serta Input Donasi *Offline*/Tunai. | Gambar 4. 15, Gambar 4. 16, Gambar 4. 17, Gambar 4. 26; Pengujian BB-01 s.d. BB-09 & BB-19 (100% Valid). | Tercapai |
| 2 | Membangun modul pengelolaan transaksi donasi, pembaruan progres capaian dana program otomatis, serta fitur ekspor laporan keuangan. | Modul Dasbor Analitik Admin, Manajemen Program & Paket, Verifikasi Donasi, serta Ekspor Laporan Excel (`.xls`) dan CSV. | Gambar 4. 24, Gambar 4. 25, Gambar 4. 26; Pengujian BB-17 s.d. BB-19 & BB-22 (100% Valid). | Tercapai |
| 3 | Menerapkan fitur Buku Besar Transparansi Publik yang mencatat mutasi dana masuk dan penyaluran dana (*disbursement*), serta penerbitan sertifikat wakaf digital ber-*QR Code*. | Modul Bukti Setoran, Sertifikat Apresiasi Wakaf Ber-*QR Code*, Laporan Transparansi Publik, dan Penyaluran Dana BAST/LPJ. | Gambar 4. 18, Gambar 4. 19, Gambar 4. 20, Gambar 4. 27; Pengujian BB-05, BB-10, BB-20, & BB-21 (100% Valid). | Tercapai |
| 4 | Menerapkan manajemen hak akses pengguna (*Role-Based Access Control*) yang memisahkan fungsi dasbor wakif (termasuk klaim donasi tamu) dan dasbor administrator. | Modul Autentikasi, Dasbor Portofolio Wakif & Klaim Donasi Tamu, Cek Status Donasi Aman, Manajemen Pengurus RBAC 5 Peran, dan *Audit Log*. | Gambar 4. 21, Gambar 4. 22, Gambar 4. 23, Gambar 4. 29; Pengujian BB-11 s.d. BB-16 & BB-25 s.d. BB-27; Skor UAT 98,00%. | Tercapai |

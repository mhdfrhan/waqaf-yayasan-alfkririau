<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\Banner;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Faq;
use App\Models\FoundationSetting;
use App\Models\OfficialBankAccount;
use App\Models\Program;
use App\Models\ProgramCategory;
use App\Models\User;
use Illuminate\Database\Seeder;

class WaqafDomainSeeder extends Seeder
{
    public static function architecturalSvgDataUri(string $title, string $subtitle, string $accentHex = '#286119', string $motif = 'mosque'): string
    {
        $motifPaths = [
            'mosque' => '<path d="M120 360 H680" stroke="#CBD4DF" stroke-width="2" /><rect x="170" y="210" width="240" height="150" rx="6" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><path d="M210 210 C210 150 370 150 370 210 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" /><line x1="290" y1="132" x2="290" y2="162" stroke="#286119" stroke-width="2.5" /><rect x="430" y="235" width="190" height="125" rx="6" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><rect x="200" y="245" width="42" height="55" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" /><rect x="268" y="245" width="44" height="115" rx="22" fill="#EFF6EC" stroke="#286119" stroke-width="2" /><rect x="336" y="245" width="42" height="55" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" />',
            'quran' => '<path d="M140 360 H660" stroke="#CBD4DF" stroke-width="2" /><path d="M260 315 L400 285 L540 315 L400 345 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" /><path d="M320 355 L400 305 L480 355" fill="none" stroke="#0F1F33" stroke-width="2.5" /><path d="M250 185 L396 210 L396 300 L250 275 Z" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><path d="M550 185 L404 210 L404 300 L550 275 Z" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />',
            'lab' => '<path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" /><rect x="210" y="185" width="220" height="135" rx="8" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><rect x="230" y="205" width="180" height="90" rx="4" fill="#EFF6EC" stroke="#286119" stroke-width="1.8" /><path d="M290 320 H350 L365 360 H275 Z" fill="#F1F4F7" stroke="#0F1F33" stroke-width="2" />',
            'cooperative' => '<path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" /><rect x="210" y="205" width="380" height="155" rx="8" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><path d="M195 205 L230 160 H570 L605 205 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />',
            'scholarship' => '<path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" /><polygon points="400,165 550,220 400,275 250,220" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" /><path d="M310 248 V315 C310 335 490 335 490 315 V248" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />',
            'infaq' => '<path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" /><rect x="230" y="190" width="340" height="170" rx="10" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" /><circle cx="400" cy="275" r="44" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />',
        ];

        $path = $motifPaths[$motif] ?? $motifPaths['mosque'];
        $safeTitle = htmlspecialchars($title, ENT_QUOTES | ENT_XML1);
        $safeSubtitle = htmlspecialchars($subtitle, ENT_QUOTES | ENT_XML1);

        $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">'
            .'<rect width="800" height="500" fill="#F8FAFB" />'
            .'<rect x="24" y="24" width="752" height="452" rx="16" fill="#FFFFFF" stroke="#E5E9EE" stroke-width="2" />'
            .'<rect x="56" y="54" width="188" height="28" rx="6" fill="#EFF6EC" />'
            .'<text x="70" y="73" font-family="sans-serif" font-size="12" font-weight="600" fill="'.$accentHex.'">DOKUMENTASI PROGRAM</text>'
            .$path
            .'<text x="56" y="418" font-family="sans-serif" font-size="20" font-weight="700" fill="#0F1F33">'.$safeTitle.'</text>'
            .'<text x="56" y="444" font-family="sans-serif" font-size="14" font-weight="400" fill="#5B6776">'.$safeSubtitle.'</text>'
            .'</svg>';

        return 'data:image/svg+xml;charset=utf-8,'.rawurlencode($svg);
    }

    public static function proofImageDataUri(string $title, string $caption): string
    {
        $safeTitle = htmlspecialchars($title, ENT_QUOTES | ENT_XML1);
        $safeCaption = htmlspecialchars($caption, ENT_QUOTES | ENT_XML1);

        $svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">'
            .'<rect width="800" height="520" fill="#EEF2F6" />'
            .'<rect x="40" y="40" width="720" height="440" rx="12" fill="#FFFFFF" stroke="#CBD4DF" stroke-width="2" />'
            .'<path d="M120 400L270 260L360 340L470 220L680 400Z" fill="#E1F1D2" stroke="#286119" stroke-width="3" stroke-linejoin="round" />'
            .'<circle cx="600" cy="150" r="32" fill="#EFF6EC" stroke="#286119" stroke-width="3" />'
            .'<text x="60" y="450" font-family="sans-serif" font-size="22" font-weight="700" fill="#0F1F33">'.$safeTitle.'</text>'
            .'<text x="60" y="476" font-family="sans-serif" font-size="15" fill="#5B6776">'.$safeCaption.'</text>'
            .'</svg>';

        return 'data:image/svg+xml;charset=utf-8,'.rawurlencode($svg);
    }

    public function run(): void
    {
        // 1. Seed Categories
        $categoriesData = [
            [
                'code' => 'cat-mendesak',
                'slug' => 'mendesak',
                'name' => 'Kebutuhan Mendesak',
                'short_label' => 'Mendesak',
                'description' => 'Program prioritas pembangunan sarana belajar dan ibadah yang sedang berjalan.',
                'sort_order' => 1,
            ],
            [
                'code' => 'cat-green-school',
                'slug' => 'infrastruktur-green-school',
                'name' => 'Infrastruktur & Green School',
                'short_label' => 'Infrastruktur & Green School',
                'description' => 'Penyediaan lahan, ruang belajar, masjid sekolah, dan fasilitas laboratorium.',
                'sort_order' => 2,
            ],
            [
                'code' => 'cat-quran',
                'slug' => 'pendidikan-quran',
                'name' => 'Pendidikan & Al-Quran',
                'short_label' => 'Pendidikan & Al-Quran',
                'description' => 'Wakaf mushaf tahfidz, buku literasi Islam, dan pembinaan guru Al-Quran.',
                'sort_order' => 3,
            ],
            [
                'code' => 'cat-produktif',
                'slug' => 'wakaf-produktif',
                'name' => 'Wakaf Produktif',
                'short_label' => 'Wakaf Produktif',
                'description' => 'Unit usaha produktif yayasan yang hasilnya menopang beasiswa dan operasional pendidikan.',
                'sort_order' => 4,
            ],
            [
                'code' => 'cat-infaq',
                'slug' => 'infaq-sosial',
                'name' => 'Infaq & Sosial',
                'short_label' => 'Infaq & Sosial',
                'description' => 'Beasiswa siswa yatim/dhuafa, santunan sosial, dan operasional dakwah melalui UPZ Al-Fikri.',
                'sort_order' => 5,
            ],
        ];

        $categoryMap = [];
        foreach ($categoriesData as $cat) {
            $model = ProgramCategory::query()->updateOrCreate(
                ['slug' => $cat['slug']],
                $cat,
            );
            $categoryMap[$cat['slug']] = $model;
        }

        // 2. Seed 6 Programs with Packages & Updates
        $programsData = [
            [
                'code' => 'prg-01',
                'slug' => 'pembangunan-masjid-green-school',
                'category_slug' => 'mendesak',
                'title' => 'Pembangunan Ruang Kelas & Masjid Islamic Green School Al-Fikri',
                'akad_type' => 'wakaf',
                'beneficiary_unit' => 'Kampus Terpadu TKIT - SMAIT Al-Fikri Pekanbaru',
                'summary' => 'Penyelesaian ruang belajar baru dan perluasan ruang shalat berjamaah siswa agar kegiatan tahfidz dan pembelajaran berjalan tenang dan layak.',
                'image_url' => self::architecturalSvgDataUri('Ruang Kelas & Masjid Kampus Green School', 'Ilustrasi Arsitektur Prasarana Pendidikan Al-Fikri Pekanbaru', '#286119', 'mosque'),
                'image_alt' => 'Ilustrasi rencana pembangunan ruang kelas dan masjid kampus Islamic Green School Al-Fikri',
                'target_amount' => 850_000_000,
                'collected_amount' => 60_000_000,
                'donor_count' => 2,
                'days_remaining' => 42,
                'is_urgent' => true,
                'min_amount' => 25_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Pertumbuhan jumlah peserta didik di lingkungan TKIT, SDIT, SMPIT, dan SMAIT Al-Fikri Pekanbaru membutuhkan penambahan ruang kelas yang sehat serta perluasan masjid sekolah sebagai pusat pembinaan adab dan halaqah Al-Quran.',
                    'Melalui program wakaf prasarana ini, Badan Wakaf Al-Fikri mengajak kaum muslimin, orang tua murid, dan alumni untuk menanamkan amal jariyah pada pembangunan fisik ruang belajar dan sarana ibadah kampus.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Pekerjaan struktur, atap, dan dinding ruang kelas baru', 'percentage' => 55, 'amount' => 467_500_000],
                    ['label' => 'Perluasan ruang utama masjid sekolah dan tempat wudhu siswa', 'percentage' => 30, 'amount' => 255_000_000],
                    ['label' => 'Instalasi listrik, ventilasi hijau, dan sarana belajar', 'percentage' => 15, 'amount' => 127_500_000],
                ],
                'packages' => [
                    ['code' => 'pkg-m2-lantai', 'label' => '1 m2 ruang belajar & ibadah', 'amount' => 350_000, 'unit_label' => 'per m2', 'description' => 'Kontribusi setara satu meter persegi pekerjaan lantai dan dinding bangunan.'],
                    ['code' => 'pkg-semen-5', 'label' => 'Paket 5 sak semen struktur', 'amount' => 425_000, 'unit_label' => 'paket material', 'description' => 'Pengadaan semen untuk pengecoran kolom dan lantai ruang belajar.'],
                    ['code' => 'pkg-wudhu', 'label' => '1 titik instalasi tempat wudhu siswa', 'amount' => 1_250_000, 'unit_label' => 'per titik', 'description' => 'Pembiayaan pipa air bersih, keran hemat air, dan keramik area wudhu.'],
                    ['code' => 'pkg-wakaf-bebas-150', 'label' => 'Paket wakaf prasarana', 'amount' => 150_000, 'unit_label' => 'bagian wakaf', 'description' => 'Patungan wakaf tunai pembangunan ruang kelas dan masjid sekolah.'],
                ],
                'updates' => [
                    ['code' => 'upd-01', 'published_at_label' => '12 Mei 2026', 'title' => 'Pengecoran lantai dasar dan tiang serambi masjid', 'summary' => 'Pengecoran lantai dasar ruang kelas seluas 180 m2 dan tiang serambi masjid sekolah telah selesai dilaksanakan dengan lancar.'],
                    ['code' => 'upd-02', 'published_at_label' => '28 April 2026', 'title' => 'Pengadaan material semen dan besi tulangan SNI', 'summary' => 'Penyaluran tahap pertama telah dibelanjakan untuk 160 sak semen dan besi tulangan struktur lantai dasar.'],
                ],
            ],
            [
                'code' => 'prg-02',
                'slug' => 'wakaf-mushaf-tahfidz-alfikri',
                'category_slug' => 'pendidikan-quran',
                'title' => 'Wakaf Mushaf Al-Quran & Sarana Halaqah Tahfidz Siswa',
                'akad_type' => 'wakaf',
                'beneficiary_unit' => 'Seluruh Jenjang TKIT, SDIT, SMPIT & SMAIT Al-Fikri',
                'summary' => 'Pengadaan mushaf standar pojok untuk hafalan harian, meja lipat halaqah, dan rak penyimpanan Al-Quran di ruang kelas serta masjid sekolah.',
                'image_url' => self::architecturalSvgDataUri('Mushaf Al-Quran & Halaqah Tahfidz', 'Sarana Hafalan Harian Peserta Didik Al-Fikri', '#286119', 'quran'),
                'image_alt' => 'Ilustrasi wakaf mushaf Al-Quran dan meja halaqah tahfidz',
                'target_amount' => 120_000_000,
                'collected_amount' => 15_000_000,
                'donor_count' => 1,
                'days_remaining' => 28,
                'is_urgent' => false,
                'min_amount' => 25_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Program tahfidz Al-Quran merupakan ruh kurikulum di seluruh unit pendidikan Yayasan Wakaf Islam Al-Fikri Riau.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Pengadaan mushaf tahfidz kertas QPP tahan lama', 'percentage' => 65, 'amount' => 78_000_000],
                    ['label' => 'Rak penyimpanan kayu dan meja lipat halaqah', 'percentage' => 25, 'amount' => 30_000_000],
                    ['label' => 'Buku mutabaah dan modul tahsin', 'percentage' => 10, 'amount' => 12_000_000],
                ],
                'packages' => [
                    ['code' => 'pkg-mushaf-1', 'label' => '1 Mushaf Tahfidz', 'amount' => 120_000, 'unit_label' => 'per mushaf', 'description' => 'Satu eksemplar mushaf pojok standar hafalan kertas QPP.'],
                    ['code' => 'pkg-mushaf-5', 'label' => 'Paket 5 Mushaf Tahfidz', 'amount' => 600_000, 'unit_label' => '5 mushaf', 'description' => 'Lima eksemplar mushaf untuk satu kelompok halaqah siswa.'],
                ],
                'updates' => [
                    ['code' => 'upd-03', 'published_at_label' => '3 Mei 2026', 'title' => 'Distribusi 300 mushaf tahap pertama ke unit SDIT & SMPIT', 'summary' => 'Sebanyak 300 mushaf tahfidz telah diserahkan kepada koordinator Al-Quran unit SDIT dan SMPIT Al-Fikri.'],
                ],
            ],
            [
                'code' => 'prg-03',
                'slug' => 'wakaf-laboratorium-ipteks-alfikri',
                'category_slug' => 'infrastruktur-green-school',
                'title' => 'Wakaf Peralatan Laboratorium IPTEKS & Komputer SMPIT-SMAIT',
                'akad_type' => 'wakaf',
                'beneficiary_unit' => 'Unit SMPIT & SMAIT Islamic Green School Al-Fikri',
                'summary' => 'Pengadaan perangkat komputer pembelajaran, mikroskop praktikum sains, dan meja kerja laboratorium untuk menunjang riset siswa.',
                'image_url' => self::architecturalSvgDataUri('Laboratorium IPTEKS & Riset Siswa', 'Sarana Praktikum Sains SMPIT & SMAIT Al-Fikri', '#286119', 'lab'),
                'image_alt' => 'Ilustrasi peralatan laboratorium sains dan komputer sekolah',
                'target_amount' => 320_000_000,
                'collected_amount' => 10_000_000,
                'donor_count' => 1,
                'days_remaining' => 60,
                'is_urgent' => false,
                'min_amount' => 50_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Sejalan dengan visi Islamic Green School yang memadukan iman dan penguasaan IPTEKS, laboratorium sains dan komputer menjadi ruang penting bagi siswa SMPIT dan SMAIT Al-Fikri.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Unit komputer praktikum dan jaringan lokal laboratorium', 'percentage' => 55, 'amount' => 176_000_000],
                    ['label' => 'Alat peraga fisika, biologi, dan mikroskop optik', 'percentage' => 30, 'amount' => 96_000_000],
                    ['label' => 'Meja kerja laboratorium dan lemari penyimpanan aman', 'percentage' => 15, 'amount' => 48_000_000],
                ],
                'packages' => [
                    ['code' => 'pkg-lab-share', 'label' => 'Patungan sarana laboratorium', 'amount' => 250_000, 'unit_label' => 'bagian wakaf', 'description' => 'Patungan pengadaan perangkat praktikum sains dan komputer.'],
                    ['code' => 'pkg-mikroskop', 'label' => '1 Unit Mikroskop Praktikum Siswa', 'amount' => 2_500_000, 'unit_label' => 'per unit', 'description' => 'Satu unit mikroskop binokuler untuk laboratorium biologi.'],
                ],
                'updates' => [],
            ],
            [
                'code' => 'prg-04',
                'slug' => 'wakaf-produktif-koperasi-pendidikan',
                'category_slug' => 'wakaf-produktif',
                'title' => 'Wakaf Produktif Gerai Koperasi & Kantin Sehat Kampus Al-Fikri',
                'akad_type' => 'wakaf',
                'beneficiary_unit' => 'Badan Wakaf Al-Fikri & Dana Abadi Beasiswa',
                'summary' => 'Pengembangan gerai koperasi perlengkapan sekolah dan kantin sehat berstandar halal-higienis yang surplus usahanya disalurkan untuk beasiswa pendidikan.',
                'image_url' => self::architecturalSvgDataUri('Gerai Koperasi & Kantin Sehat Kampus', 'Unit Wakaf Produktif Penopang Beasiswa Pendidikan', '#286119', 'cooperative'),
                'image_alt' => 'Ilustrasi gerai koperasi dan kantin sehat wakaf produktif',
                'target_amount' => 450_000_000,
                'collected_amount' => 0,
                'donor_count' => 0,
                'days_remaining' => 75,
                'is_urgent' => false,
                'min_amount' => 50_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Wakaf produktif merupakan salah satu pilar kemandirian Yayasan Wakaf Islam Al-Fikri Riau.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Renovasi dan penataan gerai koperasi serta konter kantin sehat', 'percentage' => 50, 'amount' => 225_000_000],
                    ['label' => 'Peralatan dapur higienis, pendingin, dan etalase perlengkapan siswa', 'percentage' => 35, 'amount' => 157_500_000],
                    ['label' => 'Sistem kasir terintegrasi dan modal kerja aset awal', 'percentage' => 15, 'amount' => 67_500_000],
                ],
                'packages' => [
                    ['code' => 'pkg-prod-200', 'label' => '1 Lot Wakaf Produktif Pendidikan', 'amount' => 200_000, 'unit_label' => 'per lot', 'description' => 'Kontribusi wakaf produktif penguatan unit usaha yayasan.'],
                    ['code' => 'pkg-prod-1000', 'label' => '5 Lot Wakaf Produktif Pendidikan', 'amount' => 1_000_000, 'unit_label' => '5 lot', 'description' => 'Lima lot wakaf produktif untuk peralatan gerai dan kantin sehat.'],
                ],
                'updates' => [],
            ],
            [
                'code' => 'prg-05',
                'slug' => 'program-beasiswa-pendidikan-yatim-dhuafa',
                'category_slug' => 'infaq-sosial',
                'title' => 'Infaq Beasiswa Pendidikan Siswa Yatim & Dhuafa Berprestasi',
                'akad_type' => 'infaq',
                'beneficiary_unit' => 'UPZ Al-Fikri - Siswa TKIT, SDIT, SMPIT & SMAIT',
                'summary' => 'Dukungan biaya pendidikan, seragam, dan buku paket bagi peserta didik yatim serta keluarga prasejahtera agar tetap menempuh pendidikan Islam terbaik.',
                'image_url' => self::architecturalSvgDataUri('Beasiswa Siswa Yatim & Dhuafa', 'Program Infaq Pendidikan UPZ Al-Fikri Riau', '#286119', 'scholarship'),
                'image_alt' => 'Ilustrasi program beasiswa pendidikan anak yatim dan dhuafa',
                'target_amount' => 240_000_000,
                'collected_amount' => 15_000_000,
                'donor_count' => 1,
                'days_remaining' => 35,
                'is_urgent' => false,
                'min_amount' => 25_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Melalui Unit Pengumpul Zakat (UPZ) dan pengelolaan infaq pendidikan, Yayasan Wakaf Islam Al-Fikri Riau berkomitmen menjaga agar tidak ada siswa yatim atau dhuafa berprestasi yang terputus sekolahnya.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Subsidi SPP dan daftar ulang semester siswa yatim/dhuafa', 'percentage' => 70, 'amount' => 168_000_000],
                    ['label' => 'Pengadaan buku paket pelajaran dan modul Al-Quran', 'percentage' => 20, 'amount' => 48_000_000],
                    ['label' => 'Perlengkapan seragam dan sepatu sekolah', 'percentage' => 10, 'amount' => 24_000_000],
                ],
                'packages' => [
                    ['code' => 'pkg-beasiswa-100', 'label' => 'Paket Buku & Alat Tulis Siswa', 'amount' => 100_000, 'unit_label' => 'per paket', 'description' => 'Bantuan buku tulis dan perlengkapan belajar bulanan.'],
                    ['code' => 'pkg-beasiswa-500', 'label' => 'Beasiswa Pendidikan 1 Bulan', 'amount' => 500_000, 'unit_label' => 'per siswa', 'description' => 'Subsidi biaya pendidikan bulanan untuk satu siswa yatim/dhuafa.'],
                ],
                'updates' => [],
            ],
            [
                'code' => 'prg-06',
                'slug' => 'infaq-pendidikan-dakwah',
                'category_slug' => 'infaq-sosial',
                'title' => 'Infaq Operasional Pendidikan, Dakwah & Sosial UPZ Al-Fikri',
                'akad_type' => 'infaq',
                'beneficiary_unit' => 'UPZ Al-Fikri & Syiar Dakwah Masyarakat Riau',
                'summary' => 'Infaq terbuka untuk mendukung pembinaan guru, kajian keislaman orang tua dan masyarakat, serta santunan sosial kemanusiaan di Pekanbaru.',
                'image_url' => self::architecturalSvgDataUri('Infaq Pendidikan, Dakwah & Sosial', 'Layanan Infaq Cepat Yayasan Wakaf Islam Al-Fikri Riau', '#286119', 'infaq'),
                'image_alt' => 'Ilustrasi program infaq pendidikan dan dakwah Al-Fikri',
                'target_amount' => null,
                'collected_amount' => 10_000_000,
                'donor_count' => 1,
                'days_remaining' => null,
                'is_urgent' => false,
                'min_amount' => 10_000,
                'allow_custom_amount' => true,
                'status' => 'active',
                'story_paragraphs' => [
                    'Program Infaq Pendidikan, Dakwah & Sosial disediakan bagi muhsinin yang ingin menunaikan infaq harian atau bulanan secara cepat dan fleksibel.',
                ],
                'usage_breakdown' => [
                    ['label' => 'Pembinaan guru Al-Quran dan kegiatan dakwah sekolah', 'percentage' => 50, 'amount' => null],
                    ['label' => 'Bantuan sosial kemanusiaan dan santunan masyarakat sekitar', 'percentage' => 35, 'amount' => null],
                    ['label' => 'Operasional pelayanan dan publikasi edukasi wakaf-infaq', 'percentage' => 15, 'amount' => null],
                ],
                'packages' => [
                    ['code' => 'pkg-infaq-25', 'label' => 'Infaq Harian', 'amount' => 25_000, 'unit_label' => 'infaq', 'description' => 'Infaq ringan untuk dakwah dan pendidikan.'],
                    ['code' => 'pkg-infaq-100', 'label' => 'Infaq Terbaik', 'amount' => 100_000, 'unit_label' => 'infaq', 'description' => 'Infaq pengembangan pendidikan dan sosial umat.'],
                ],
                'updates' => [],
            ],
        ];

        $programMap = [];
        foreach ($programsData as $progData) {
            $category = $categoryMap[$progData['category_slug']];
            $packages = $progData['packages'];
            $updates = $progData['updates'];
            unset($progData['category_slug'], $progData['packages'], $progData['updates']);

            $program = Program::query()->updateOrCreate(
                ['slug' => $progData['slug']],
                [
                    ...$progData,
                    'category_id' => $category->id,
                    'legal_note' => 'Dikelola oleh Badan Wakaf Al-Fikri di bawah Yayasan Wakaf Islam Al-Fikri Riau (SK Kemenkumham RI AHU-6809.AH.01.04.TAHUN 2011 tanggal 19 Oktober 2011).',
                ],
            );

            $program->packages()->delete();
            foreach ($packages as $idx => $pkg) {
                $program->packages()->create([
                    ...$pkg,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]);
            }

            $program->updates()->delete();
            foreach ($updates as $upd) {
                $program->updates()->create($upd);
            }

            $programMap[$program->slug] = $program;
        }

        // 3. Seed Realistic Donations (6 Paid + 2 Pending)
        $wakifUser = User::query()->where('email', 'wakif@alfikririau.sch.id')->first();
        $donationsData = [
            [
                'public_code' => '01J9AFDEMO01',
                'invoice_no' => 'AF-2611-000104',
                'program_slug' => 'pembangunan-masjid-green-school',
                'akad_type' => 'wakaf',
                'donor_name' => 'H. Ahmad Fauzi',
                'donor_phone' => '081234567890',
                'normalized_phone' => '081234567890',
                'donor_email' => 'wakif@alfikririau.sch.id',
                'is_anonymous' => false,
                'on_behalf_of' => 'Almarhum H. Sulaiman bin Abdul Karim',
                'prayer' => 'Semoga menjadi amal jariyah bagi ayahanda kami tercinta dan bermanfaat bagi santri Al-Fikri.',
                'base_amount' => 35_000_000,
                'fee_amount' => 0,
                'total_amount' => 35_000_000,
                'payment_channel_code' => 'qris',
                'payment_code' => '00020101021226610014ID.CO.ALFIKRI.WWW0118936005030000089104',
                'status' => 'paid',
                'certificate_code' => 'SAW/BW-AF/2026/000104',
                'source' => 'web',
                'paid_at' => now()->subDays(3),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO02',
                'invoice_no' => 'AF-2611-000102',
                'program_slug' => 'pembangunan-masjid-green-school',
                'akad_type' => 'wakaf',
                'donor_name' => 'Hj. Siti Rahmah',
                'donor_phone' => '081298765432',
                'normalized_phone' => '081298765432',
                'is_anonymous' => false,
                'on_behalf_of' => 'Keluarga Besar H. Mahmud Yunus',
                'prayer' => 'Semoga berkah untuk dakwah dan pendidikan santri Al-Fikri.',
                'base_amount' => 25_000_000,
                'fee_amount' => 0,
                'total_amount' => 25_000_000,
                'payment_channel_code' => 'va_bsi',
                'payment_code' => '9008812611000102',
                'status' => 'paid',
                'certificate_code' => 'SAW/BW-AF/2026/000102',
                'source' => 'web',
                'paid_at' => now()->subDays(2),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO03',
                'invoice_no' => 'AF-2611-000103',
                'program_slug' => 'wakaf-mushaf-tahfidz-alfikri',
                'akad_type' => 'wakaf',
                'donor_name' => 'dr. H. Hendra Wijaya, Sp.A',
                'donor_phone' => '081377889900',
                'normalized_phone' => '081377889900',
                'is_anonymous' => false,
                'on_behalf_of' => 'Almarhumah Hj. Zubaidah binti Mansur',
                'prayer' => 'Pahala mengalir untuk ibunda tercinta.',
                'base_amount' => 15_000_000,
                'fee_amount' => 0,
                'total_amount' => 15_000_000,
                'payment_channel_code' => 'va_bsi',
                'payment_code' => '9008812611000103',
                'status' => 'paid',
                'certificate_code' => 'SAW/BW-AF/2026/000103',
                'source' => 'web',
                'paid_at' => now()->subDay(),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO04',
                'invoice_no' => 'AF-2611-000105',
                'program_slug' => 'wakaf-laboratorium-ipteks-alfikri',
                'akad_type' => 'wakaf',
                'donor_name' => 'Hamba Allah',
                'donor_phone' => '081277665544',
                'normalized_phone' => '081277665544',
                'is_anonymous' => true,
                'prayer' => 'Bismillah, semoga bermanfaat melahirkan saintis muslim berakhlak mulia.',
                'base_amount' => 10_000_000,
                'fee_amount' => 0,
                'total_amount' => 10_000_000,
                'payment_channel_code' => 'qris',
                'payment_code' => '00020101021226610014ID.CO.ALFIKRI.WWW0118936005030000089105',
                'status' => 'paid',
                'certificate_code' => 'SAW/BW-AF/2026/000105',
                'source' => 'web',
                'paid_at' => now()->subHours(12),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO05',
                'invoice_no' => 'AF-2611-000106',
                'program_slug' => 'program-beasiswa-pendidikan-yatim-dhuafa',
                'akad_type' => 'infaq',
                'donor_name' => 'dr. Farida Hanum',
                'donor_phone' => '081122334455',
                'normalized_phone' => '081122334455',
                'is_anonymous' => false,
                'prayer' => 'Semoga adik-adik yatim/dhuafa terus semangat meraih cita-cita.',
                'base_amount' => 15_000_000,
                'fee_amount' => 0,
                'total_amount' => 15_000_000,
                'payment_channel_code' => 'va_bsi',
                'payment_code' => '9008812611000106',
                'status' => 'paid',
                'certificate_code' => 'SAI/UPZ-AF/2026/000106',
                'source' => 'web',
                'paid_at' => now()->subDays(2),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO06',
                'invoice_no' => 'AF-2611-000107',
                'program_slug' => 'infaq-pendidikan-dakwah',
                'akad_type' => 'infaq',
                'donor_name' => 'Ir. Hendra Pratama',
                'donor_phone' => '081233445566',
                'normalized_phone' => '081233445566',
                'is_anonymous' => false,
                'prayer' => 'Dukungan untuk pembinaan guru Al-Quran dan operasional dakwah.',
                'base_amount' => 10_000_000,
                'fee_amount' => 0,
                'total_amount' => 10_000_000,
                'payment_channel_code' => 'qris',
                'payment_code' => '00020101021226610014ID.CO.ALFIKRI.WWW0118936005030000089107',
                'status' => 'paid',
                'certificate_code' => 'SAI/UPZ-AF/2026/000107',
                'source' => 'web',
                'paid_at' => now()->subHours(6),
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO07',
                'invoice_no' => 'AF-2611-000108',
                'program_slug' => 'pembangunan-masjid-green-school',
                'akad_type' => 'wakaf',
                'donor_name' => 'Bapak Syamsul Bahri',
                'donor_phone' => '081266778899',
                'normalized_phone' => '081266778899',
                'is_anonymous' => false,
                'base_amount' => 5_000_000,
                'fee_amount' => 0,
                'total_amount' => 5_000_000,
                'payment_channel_code' => 'qris',
                'payment_code' => '00020101021226610014ID.CO.ALFIKRI.WWW0118936005030000089108',
                'status' => 'pending',
                'source' => 'web',
                'expires_at' => now()->addHours(24),
            ],
            [
                'public_code' => '01J9AFDEMO08',
                'invoice_no' => 'AF-2611-000109',
                'program_slug' => 'program-beasiswa-pendidikan-yatim-dhuafa',
                'akad_type' => 'infaq',
                'donor_name' => 'Hamba Allah',
                'donor_phone' => '081255443322',
                'normalized_phone' => '081255443322',
                'is_anonymous' => true,
                'base_amount' => 1_000_000,
                'fee_amount' => 0,
                'total_amount' => 1_000_000,
                'payment_channel_code' => 'va_bsi',
                'payment_code' => '9008812611000109',
                'status' => 'pending',
                'source' => 'web',
                'expires_at' => now()->addHours(24),
            ],
        ];

        foreach ($donationsData as $don) {
            $prog = $programMap[$don['program_slug']];
            Donation::query()->updateOrCreate(
                ['public_code' => $don['public_code']],
                [
                    ...$don,
                    'program_id' => $prog->id,
                    'program_title' => $prog->title,
                    'user_id' => $wakifUser?->id,
                ],
            );
        }

        // 4. Seed Realistic Disbursements (Wakaf & Infaq)
        $disbursementsData = [
            [
                'code' => 'dsb-01',
                'program_slug' => 'pembangunan-masjid-green-school',
                'date_label' => '12 Mei 2026',
                'program_title' => 'Pembangunan Ruang Kelas & Masjid Islamic Green School Al-Fikri',
                'beneficiary_unit' => 'Kampus Terpadu TKIT - SMAIT Al-Fikri Pekanbaru',
                'akad_type' => 'wakaf',
                'amount' => 25_000_000,
                'usage_note' => 'Pembayaran termin pertama pekerjaan cor beton lantai dasar ruang kelas dan tiang serambi masjid sekolah.',
                'document_code' => 'BAST-WKF/AF/2026/05-14',
                'proofs' => [
                    ['code' => 'prf-01a', 'title' => 'Pengecoran lantai dasar kelas', 'caption' => 'Pengecoran lantai dasar ruang kelas dan serambi'],
                    ['code' => 'prf-01b', 'title' => 'Pemasangan kolom utama masjid', 'caption' => 'Pemasangan tulangan kolom utama serambi masjid'],
                    ['code' => 'prf-01c', 'title' => 'Berita Acara Serah Terima (BAST)', 'caption' => 'BAST pekerjaan struktur beton tahap pertama'],
                ],
            ],
            [
                'code' => 'dsb-02',
                'program_slug' => 'program-beasiswa-pendidikan-yatim-dhuafa',
                'date_label' => '2 Mei 2026',
                'program_title' => 'Infaq Beasiswa Pendidikan Siswa Yatim & Dhuafa Berprestasi',
                'beneficiary_unit' => 'UPZ Al-Fikri (18 Santri Yatim & Dhuafa)',
                'akad_type' => 'infaq',
                'amount' => 8_000_000,
                'usage_note' => 'Penyaluran beasiswa pendidikan dan paket buku ajar semester berjalan untuk 18 siswa yatim/dhuafa.',
                'document_code' => 'LPJ-INF/UPZ-AF/2026/05-01',
                'proofs' => [
                    ['code' => 'prf-02a', 'title' => 'Penyerahan beasiswa santri', 'caption' => 'Penyerahan beasiswa pendidikan kepada santri binaan'],
                    ['code' => 'prf-02b', 'title' => 'Distribusi paket buku ajar', 'caption' => 'Pembagian paket buku pelajaran semester berjalan'],
                ],
            ],
        ];

        foreach ($disbursementsData as $dsbData) {
            $prog = $programMap[$dsbData['program_slug']];
            $proofs = $dsbData['proofs'];
            unset($dsbData['program_slug'], $dsbData['proofs']);

            $disbursement = Disbursement::query()->updateOrCreate(
                ['code' => $dsbData['code']],
                [
                    ...$dsbData,
                    'program_id' => $prog->id,
                    'is_public' => true,
                ],
            );

            $disbursement->proofs()->delete();
            foreach ($proofs as $idx => $p) {
                $disbursement->proofs()->create([
                    'code' => $p['code'],
                    'url' => self::proofImageDataUri($p['title'], $p['caption']),
                    'caption' => $p['caption'],
                    'sort_order' => $idx + 1,
                ]);
            }
        }

        // 5. Seed Banners
        $banners = [
            [
                'code' => 'banner-01',
                'image_url' => '/assets/banners/banner-wakaf-sarana.svg',
                'image_alt' => 'Banner wakaf pembangunan ruang kelas dan masjid Islamic Green School Al-Fikri',
                'link_url' => '/program/pembangunan-masjid-green-school',
                'sort_order' => 1,
            ],
            [
                'code' => 'banner-02',
                'image_url' => '/assets/banners/banner-wakaf-mushaf.svg',
                'image_alt' => 'Banner wakaf mushaf Al-Quran untuk halaqah tahfidz',
                'link_url' => '/program/wakaf-mushaf-tahfidz-alfikri',
                'sort_order' => 2,
            ],
            [
                'code' => 'banner-03',
                'image_url' => '/assets/banners/banner-infaq-beasiswa.svg',
                'image_alt' => 'Banner infaq beasiswa siswa yatim dan dhuafa',
                'link_url' => '/program/program-beasiswa-pendidikan-yatim-dhuafa',
                'sort_order' => 3,
            ],
        ];

        foreach ($banners as $b) {
            Banner::query()->updateOrCreate(['code' => $b['code']], [...$b, 'is_active' => true]);
        }

        // 6. Seed FAQs
        $faqs = [
            [
                'code' => 'faq-01',
                'category' => 'wakaf-infaq',
                'question' => 'Apa perbedaan antara program Wakaf dan program Infaq di Badan Wakaf Al-Fikri?',
                'answer' => 'Wakaf ditujukan untuk pengadaan harta benda atau prasarana yang pokoknya dijaga utuh dan manfaatnya mengalir berkesinambungan, seperti ruang kelas, masjid, laboratorium, mushaf, serta unit usaha produktif. Sedangkan Infaq digunakan langsung untuk membiayai program berjalan seperti beasiswa siswa yatim/dhuafa, operasional pendidikan, dan kegiatan dakwah melalui UPZ Al-Fikri.',
                'sort_order' => 1,
            ],
            [
                'code' => 'faq-02',
                'category' => 'pembayaran',
                'question' => 'Bagaimana cara kerja pembayaran QRIS dan Virtual Account otomatis?',
                'answer' => 'Setelah Anda mengisi nominal dan data wakif pada halaman program, sistem menerbitkan kode QRIS Nasional atau nomor Virtual Account Bank Syariah (BSI & Bank Muamalat) melalui gerbang pembayaran resmi. Begitu pembayaran diselesaikan dari aplikasi bank syariah atau e-wallet Anda, status transaksi diperbarui otomatis tanpa perlu mengirim bukti transfer manual.',
                'sort_order' => 2,
            ],
            [
                'code' => 'faq-03',
                'category' => 'wakaf-infaq',
                'question' => 'Bagaimana proses berwakaf langsung di halaman detail program?',
                'answer' => 'Anda cukup memilih paket atau mengisi nominal pada halaman detail program, lalu klik Wakaf Sekarang. Jendela modal akan muncul untuk mengisi nama, nomor WhatsApp, dan memilih QRIS atau Virtual Account tanpa berpindah halaman.',
                'sort_order' => 3,
            ],
            [
                'code' => 'faq-04',
                'category' => 'privasi-bukti',
                'question' => 'Apakah saya harus membuat akun atau login untuk berwakaf dan mengunduh bukti setoran?',
                'answer' => 'Tidak wajib. Anda dapat menunaikan wakaf maupun infaq langsung tanpa membuat akun. Setelah pembayaran lunas, Anda dapat langsung mengunduh bukti setoran dan Sertifikat Apresiasi Wakaf dari halaman status pembayaran, atau mencarinya kembali kapan saja di menu Cek Donasi menggunakan kombinasi Nomor Referensi Invoice dan Nomor WhatsApp Anda.',
                'sort_order' => 4,
            ],
            [
                'code' => 'faq-05',
                'category' => 'privasi-bukti',
                'question' => 'Bagaimana jika saya ingin menyembunyikan nama di daftar wakif atau berwakaf atas nama orang tua?',
                'answer' => 'Anda dapat mencentang pilihan "Sembunyikan nama saya sebagai Hamba Allah" pada formulir donasi. Daftar donatur publik hanya akan menampilkan Hamba Allah, sementara Sertifikat Apresiasi Wakaf tetap dapat mencantumkan nama asli atau nama orang tua/keluarga yang Anda niatkan pada kolom Wakaf atas nama.',
                'sort_order' => 5,
            ],
            [
                'code' => 'faq-06',
                'category' => 'privasi-bukti',
                'question' => 'Bagaimana pelindungan data pribadi nomor WhatsApp dan email saya?',
                'answer' => 'Sesuai prinsip pelindungan data pribadi (UU PDP), nomor WhatsApp dan alamat email wakif tidak pernah ditampilkan pada daftar donatur publik maupun URL terbuka. Halaman Cek Donasi juga mewajibkan kecocokan nomor referensi sekaligus nomor WhatsApp agar rincian transaksi tidak dapat dibuka oleh pihak lain.',
                'sort_order' => 6,
            ],
        ];

        foreach ($faqs as $f) {
            Faq::query()->updateOrCreate(['code' => $f['code']], [...$f, 'is_active' => true]);
        }

        // 7. Seed Official Bank Accounts
        $banks = [
            [
                'code' => 'bnk-1',
                'bank_name' => 'Bank Syariah Indonesia (BSI)',
                'account_number' => '7182940019',
                'account_holder' => 'Yayasan Wakaf Islam Al Fikri Riau (Wakaf)',
                'fund_designation' => 'Wakaf',
            ],
            [
                'code' => 'bnk-2',
                'bank_name' => 'Bank Riau Kepri Syariah (BRKS)',
                'account_number' => '8201149820',
                'account_holder' => 'Badan Wakaf Al-Fikri Riau',
                'fund_designation' => 'Wakaf',
            ],
            [
                'code' => 'bnk-3',
                'bank_name' => 'Bank Syariah Indonesia (BSI)',
                'account_number' => '7182940027',
                'account_holder' => 'UPZ Yayasan Wakaf Islam Al Fikri Riau (Infaq)',
                'fund_designation' => 'Infaq & Operasional',
            ],
        ];

        foreach ($banks as $bnk) {
            OfficialBankAccount::query()->updateOrCreate(['code' => $bnk['code']], [...$bnk, 'is_active' => true]);
        }

        // 8. Seed Foundation Settings
        FoundationSetting::query()->updateOrCreate(
            ['key' => 'general'],
            [
                'value' => [
                    'foundationName' => 'Yayasan Wakaf Islam Al-Fikri Riau',
                    'waqafBodyName' => 'Badan Wakaf Al-Fikri',
                    'kemendikdasmenNo' => 'Nomor 19',
                    'kemenkumhamNo' => 'AHU-6809.AH.01.04.TAHUN 2011',
                    'phone' => 'Telp. 0761-863587 / Fax. 28282',
                    'email' => 'grahaalfikri@gmail.com',
                    'address' => 'Jl. Paus No. 74 A / Jl. Paus No. 72 A, Kelurahan Tangkerang Barat, Kecamatan Marpoyan Damai, Kota Pekanbaru, Provinsi Riau',
                    'pledgeText' => 'Saya ikrarkan wakaf uang ini karena Allah Taala melalui Badan Wakaf Al-Fikri (Yayasan Wakaf Islam Al-Fikri Riau) agar pokok dananya dijaga utuh dan manfaatnya disalurkan bagi pendidikan dan dakwah umat.',
                    'signerName' => 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
                    'waTemplate' => 'Jazakumullahu khairan Bapak/Ibu {nama_wakif}, setoran {jenis_akad} Anda sebesar {nominal} pada program "{judul_program}" (Invoice: {nomor_invoice}) telah kami terima dan diverifikasi Lunas.',
                ],
            ],
        );

        // 9. Seed Realistic Audit Logs
        $logs = [
            [
                'code' => 'log-01',
                'timestamp_label' => '2026-11-08 09:42 WIB',
                'actor' => 'Bendahara Badan Wakaf Al-Fikri',
                'role' => 'Admin Keuangan',
                'module' => 'Donasi & Verifikasi',
                'action' => 'Memverifikasi lunas setoran wakaf AF-2611-000104 sebesar Rp 35.000.000 dan menerbitkan Sertifikat SAW/BW-AF/2026/000104.',
            ],
            [
                'code' => 'log-02',
                'timestamp_label' => '2026-11-08 08:15 WIB',
                'actor' => 'Tim Program & Humas Al-Fikri',
                'role' => 'Admin Konten',
                'module' => 'Program & Paket',
                'action' => 'Mempublikasikan kabar penyaluran Pembangunan Ruang Kelas & Masjid Islamic Green School Al-Fikri.',
            ],
            [
                'code' => 'log-03',
                'timestamp_label' => '2026-11-07 16:30 WIB',
                'actor' => 'Bendahara Badan Wakaf Al-Fikri',
                'role' => 'Admin Keuangan',
                'module' => 'Penyaluran & Buku Besar',
                'action' => 'Mencatat penyaluran dana BAST-WKF/AF/2026/05-14 senilai Rp 25.000.000 beserta 3 foto dokumentasi lapangan.',
            ],
            [
                'code' => 'log-04',
                'timestamp_label' => '2026-11-07 10:05 WIB',
                'actor' => 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
                'role' => 'Super Admin',
                'module' => 'Pengaturan Lembaga',
                'action' => 'Memperbarui integrasi gerbang pembayaran Midtrans Snap QRIS Sandbox.',
            ],
        ];

        foreach ($logs as $l) {
            AuditLog::query()->updateOrCreate(['code' => $l['code']], $l);
        }
    }
}

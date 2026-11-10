import type {
    FaqItem,
    FoundationIdentity,
    BannerItem,
    PaymentChannelOption,
    ProgramCategory,
    ProgramDetail,
    ProgramSummary,
    TransparencyLedgerSummary,
} from '@/types/waqaf';

function escapeXml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

export function createArchitecturalSvgDataUri(
    title: string,
    subtitle: string,
    accentHex: string,
    motif:
        | 'mosque'
        | 'quran'
        | 'lab'
        | 'cooperative'
        | 'scholarship'
        | 'infaq' = 'mosque',
): string {
    const motifPaths: Record<typeof motif, string> = {
        mosque: `
            <path d="M120 360 H680" stroke="#CBD4DF" stroke-width="2" />
            <rect x="170" y="210" width="240" height="150" rx="6" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <path d="M210 210 C210 150 370 150 370 210 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />
            <line x1="290" y1="132" x2="290" y2="162" stroke="#286119" stroke-width="2.5" />
            <rect x="430" y="235" width="190" height="125" rx="6" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <rect x="200" y="245" width="42" height="55" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" />
            <rect x="268" y="245" width="44" height="115" rx="22" fill="#EFF6EC" stroke="#286119" stroke-width="2" />
            <rect x="336" y="245" width="42" height="55" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" />
            <rect x="460" y="265" width="55" height="42" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" />
            <rect x="535" y="265" width="55" height="42" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.5" />
        `,
        quran: `
            <path d="M140 360 H660" stroke="#CBD4DF" stroke-width="2" />
            <path d="M260 315 L400 285 L540 315 L400 345 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />
            <path d="M320 355 L400 305 L480 355" fill="none" stroke="#0F1F33" stroke-width="2.5" />
            <path d="M250 185 L396 210 L396 300 L250 275 Z" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <path d="M550 185 L404 210 L404 300 L550 275 Z" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <line x1="280" y1="215" x2="370" y2="230" stroke="#286119" stroke-width="2" />
            <line x1="280" y1="240" x2="370" y2="255" stroke="#5B6776" stroke-width="1.5" />
            <line x1="520" y1="215" x2="430" y2="230" stroke="#286119" stroke-width="2" />
            <line x1="520" y1="240" x2="430" y2="255" stroke="#5B6776" stroke-width="1.5" />
        `,
        lab: `
            <path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" />
            <rect x="210" y="185" width="220" height="135" rx="8" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <rect x="230" y="205" width="180" height="90" rx="4" fill="#EFF6EC" stroke="#286119" stroke-width="1.8" />
            <path d="M290 320 H350 L365 360 H275 Z" fill="#F1F4F7" stroke="#0F1F33" stroke-width="2" />
            <path d="M495 215 H535 V255 L570 335 C574 345 567 360 554 360 H476 C463 360 456 345 460 335 L495 255 Z" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <path d="M474 310 H556 L565 340 H465 Z" fill="#EFF6EC" stroke="#286119" stroke-width="1.8" />
        `,
        cooperative: `
            <path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" />
            <rect x="210" y="205" width="380" height="155" rx="8" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <path d="M195 205 L230 160 H570 L605 205 Z" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />
            <rect x="255" y="245" width="135" height="75" rx="4" fill="#F1F4F7" stroke="#5B6776" stroke-width="1.8" />
            <rect x="430" y="245" width="110" height="115" rx="4" fill="#EFF6EC" stroke="#286119" stroke-width="2" />
        `,
        scholarship: `
            <path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" />
            <polygon points="400,165 550,220 400,275 250,220" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />
            <path d="M310 248 V315 C310 335 490 335 490 315 V248" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <line x1="530" y1="228" x2="530" y2="305" stroke="#0F1F33" stroke-width="2.5" />
            <circle cx="530" cy="312" r="7" fill="#286119" />
        `,
        infaq: `
            <path d="M130 360 H670" stroke="#CBD4DF" stroke-width="2" />
            <rect x="230" y="190" width="340" height="170" rx="10" fill="#FFFFFF" stroke="#0F1F33" stroke-width="2.5" />
            <rect x="330" y="162" width="140" height="28" rx="6" fill="#EFF6EC" stroke="#286119" stroke-width="2" />
            <circle cx="400" cy="275" r="44" fill="#EFF6EC" stroke="#286119" stroke-width="2.5" />
            <path d="M385 275 L396 286 L418 264" fill="none" stroke="#286119" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        `,
    };

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
        <rect width="800" height="500" fill="#F8FAFB" />
        <rect x="24" y="24" width="752" height="452" rx="16" fill="#FFFFFF" stroke="#E5E9EE" stroke-width="2" />
        <rect x="56" y="54" width="188" height="28" rx="6" fill="#EFF6EC" />
        <text x="70" y="73" font-family="sans-serif" font-size="12" font-weight="600" fill="${accentHex}">DOKUMENTASI PROGRAM</text>
        ${motifPaths[motif]}
        <text x="56" y="418" font-family="sans-serif" font-size="20" font-weight="700" fill="#0F1F33">${escapeXml(title)}</text>
        <text x="56" y="444" font-family="sans-serif" font-size="14" font-weight="400" fill="#5B6776">${escapeXml(subtitle)}</text>
    </svg>`;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createProofImageDataUri(
    title: string,
    caption: string,
): string {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520">
        <rect width="800" height="520" fill="#EEF2F6" />
        <rect x="40" y="40" width="720" height="440" rx="12" fill="#FFFFFF" stroke="#CBD4DF" stroke-width="2" />
        <path d="M120 400L270 260L360 340L470 220L680 400Z" fill="#E1F1D2" stroke="#286119" stroke-width="3" stroke-linejoin="round" />
        <circle cx="600" cy="150" r="32" fill="#EFF6EC" stroke="#286119" stroke-width="3" />
        <text x="60" y="450" font-family="sans-serif" font-size="22" font-weight="700" fill="#0F1F33">${escapeXml(title)}</text>
        <text x="60" y="476" font-family="sans-serif" font-size="15" fill="#5B6776">${escapeXml(caption)}</text>
    </svg>`;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const FOUNDATION_IDENTITY: FoundationIdentity = {
    name: 'Yayasan Wakaf Islam Al-Fikri Riau',
    waqafBodyName: 'Badan Wakaf Al-Fikri',
    upzName: 'Unit Pengumpul Zakat (UPZ) Al-Fikri',
    leaderName: 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
    foundedDateLabel: '18 Juni 2010',
    deedNumber: 'Nomor 19',
    deedDateLabel: '18 Juni 2010',
    notaryName: 'Tati Nengsih, SH., MKn',
    kemenkumhamDecree: 'AHU-6809.AH.01.04.TAHUN 2011',
    kemenkumhamDateLabel: '19 Oktober 2011',
    city: 'Kota Pekanbaru, Provinsi Riau',
    address:
        'Jl. Paus No. 74 A / Jl. Paus No. 72 A, Kelurahan Tangkerang Barat, Kecamatan Marpoyan Damai, Kota Pekanbaru, Provinsi Riau (Kode Pos: 28282 / 28124)',
    campusCenterAddress:
        'Jl. Kereta Api / Jl. Merak No. 1, Kelurahan Tangkerang Tengah, Kecamatan Marpoyan Damai, Kota Pekanbaru, Riau',
    phoneFax: 'Telp. 0761-863587 / Fax. 28282',
    email: 'grahaalfikri@gmail.com',
    officialWebsite: 'https://alfikririau.sch.id/',
    spmbUrl: 'https://alfikririau.sch.id/',
    pillars: [
        {
            title: 'Pendidikan Islam Terpadu (Islamic Green School)',
            description:
                'Mengintegrasikan penguatan karakter Islami, hafalan Al-Quran, wawasan lingkungan, dan penguasaan teknologi mulai jenjang TK IT, SD IT, SMP IT, hingga SMA IT.',
        },
        {
            title: 'Pengelolaan Wakaf Produktif & Sarana Pendidikan',
            description:
                'Melalui Badan Wakaf Al-Fikri, pokok harta wakaf dijaga keutuhannya untuk penyediaan lahan, ruang belajar, masjid kampus, dan unit usaha penopang pendidikan.',
        },
        {
            title: 'Layanan Zakat, Infaq, dan Sosial Kemanusiaan',
            description:
                'Melalui UPZ Al-Fikri, dana infaq dan zakat disalurkan terarah bagi beasiswa siswa yatim/dhuafa, pembinaan guru, dan dakwah masyarakat.',
        },
        {
            title: 'Kemandirian Ekonomi Umat Berkelanjutan',
            description:
                'Pengembangan amal usaha di lingkungan yayasan yang hasilnya kembali menopang biaya operasional pendidikan dan syiar Islam.',
        },
    ],
    educationUnits: [
        {
            code: 'TK IT',
            name: 'TK IT Al-Fikri',
            levelLabel: 'Taman Kanak-kanak',
            location: 'Kabupaten Bengkalis, Riau',
            focus: 'Tingkat anak usia dini yang berfokus pada pembentukan karakter dasar Islami dan pengenalan lingkungan.',
        },
        {
            code: 'SD IT',
            name: 'SD IT Al-Fikri Islamic Green School',
            levelLabel: 'Institusi Pendidikan Tingkat Dasar',
            location:
                'Jl. Merak No. 1, Kelurahan Tangkerang Tengah, Kecamatan Marpoyan Damai, Kota Pekanbaru',
            focus: 'Pendidikan tingkat dasar yang menerapkan kurikulum Merdeka dengan sistem belajar sepanjang hari (Full Day School). Fokus pada budaya inovasi dan penguatan pondasi Al-Quran.',
        },
        {
            code: 'SMP IT',
            name: 'SMP IT Al-Fikri',
            levelLabel: 'Sekolah Menengah Umum (Tingkat Pertama)',
            location:
                'Jl. Kereta Api, Kelurahan Tangkerang Tengah, Kecamatan Marpoyan Damai, Kota Pekanbaru',
            focus: 'Pendidikan tingkat menengah pertama untuk memperdalam ilmu agama, kemandirian siswa, dan kemampuan akademis dasar.',
        },
        {
            code: 'SMA IT',
            name: 'SMA IT Islamic Green School Al-Fikri',
            levelLabel: 'Sekolah Menengah Umum (Tingkat Atas)',
            location:
                'Jl. Kereta Api, Kelurahan Tangkerang Tengah, Kecamatan Marpoyan Damai, Kota Pekanbaru',
            focus: 'Tingkat menengah atas dengan keunggulan visi Global Muslim Scholar & Technopreneurship. Program utamanya memadukan hafalan Al-Quran bersanad, metodologi riset ilmiah, inkubasi bisnis digital, serta persiapan masuk perguruan tinggi unggulan.',
        },
    ],
    governanceSummary: [
        {
            role: 'Dewan Pembina',
            count: 5,
            duty: 'Menetapkan arah kebijakan strategis, menjaga khittah wakaf pendidikan, dan mengawasi kepatuhan syariah.',
        },
        {
            role: 'Pengurus Yayasan',
            count: 3,
            duty: 'Dipimpin oleh H. Abdul Rasyid Suharto Pua Upa, M.Ed dalam menjalankan tata kelola harian lembaga pendidikan, Badan Wakaf Al-Fikri, dan pelaporan keuangan berkala.',
        },
        {
            role: 'Dewan Pengawas',
            count: 5,
            duty: 'Melakukan audit kepatuhan penggunaan dana wakaf dan infaq agar sesuai akad peruntukan wakif.',
        },
    ],
};

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
    {
        id: 'cat-mendesak',
        slug: 'mendesak',
        name: 'Mendesak',
        shortLabel: 'Mendesak',
        description:
            'Kebutuhan prasarana prioritas yang sedang berjalan di lingkungan kampus Al-Fikri.',
    },
    {
        id: 'cat-infrastruktur',
        slug: 'infrastruktur-green-school',
        name: 'Infrastruktur & Green School',
        shortLabel: 'Infrastruktur & Green School',
        description:
            'Pembangunan ruang belajar, masjid sekolah, dan laboratorium TKIT, SDIT, SMPIT, SMAIT.',
    },
    {
        id: 'cat-quran',
        slug: 'pendidikan-quran',
        name: 'Pendidikan & Al-Quran',
        shortLabel: 'Pendidikan & Al-Quran',
        description:
            'Pengadaan mushaf tahfidz, pembinaan halaqah, dan sarana ibadah siswa.',
    },
    {
        id: 'cat-produktif',
        slug: 'wakaf-produktif',
        name: 'Wakaf Produktif',
        shortLabel: 'Wakaf Produktif',
        description:
            'Unit usaha pendidikan yang manfaatnya membiayai beasiswa dan perawatan sekolah.',
    },
    {
        id: 'cat-infaq',
        slug: 'infaq-sosial',
        name: 'Infaq & Sosial',
        shortLabel: 'Infaq & Sosial',
        description:
            'Penyaluran langsung beasiswa yatim/dhuafa, operasional dakwah, dan kegiatan sosial UPZ Al-Fikri.',
    },
];

export const MOCK_PROGRAMS: ProgramDetail[] = [
    {
        id: 'prg-01',
        slug: 'pembangunan-masjid-green-school',
        title: 'Pembangunan Ruang Kelas & Masjid Islamic Green School Al-Fikri',
        categorySlug: 'mendesak',
        categoryName: 'Mendesak',
        akadType: 'wakaf',
        beneficiaryUnit: 'Kampus Terpadu TKIT - SMAIT Al-Fikri Pekanbaru',
        summary:
            'Penyelesaian ruang belajar baru dan perluasan ruang shalat berjamaah siswa agar kegiatan tahfidz dan pembelajaran harian berjalan nyaman.',
        imageUrl: createArchitecturalSvgDataUri(
            'Ruang Kelas & Masjid Kampus Green School',
            'Ilustrasi Arsitektur Prasarana Pendidikan Al-Fikri Pekanbaru',
            '#286119',
            'mosque',
        ),
        imageAlt:
            'Pratinjau arsitektur pembangunan ruang kelas dan masjid Islamic Green School Al-Fikri',
        targetAmount: 850_000_000,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: 42,
        isUrgent: true,
        minAmount: 50_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-semen',
                label: 'Paket Material Semen & Bata',
                amount: 150_000,
                unitLabel: '1 paket material',
                description: 'Pengadaan semen dan bata ringan dinding kelas.',
            },
            {
                id: 'pkg-m2-ruang',
                label: '1 m2 ruang belajar (Rp 350.000)',
                amount: 350_000,
                unitLabel: '1 m2 ruang belajar',
                description:
                    'Wakaf luasan lantai ruang kelas dan serambi masjid sekolah.',
            },
            {
                id: 'pkg-konstruksi-utama',
                label: '1 Unit Tiang Struktur Utama',
                amount: 1_000_000,
                unitLabel: '1 titik struktur',
                description:
                    'Pengecoran kolom struktur utama bangunan dua lantai.',
            },
        ],
        storyParagraphs: [
            'Pertumbuhan jumlah peserta didik di lingkungan Islamic Green School Al-Fikri Pekanbaru membutuhkan penambahan ruang kelas yang sehat, terang alami, dan terhubung langsung dengan area masjid kampus untuk pembiasaan shalat berjamaah serta halaqah Al-Quran.',
            'Melalui Badan Wakaf Al-Fikri, program ini dikelola dengan akad wakaf sarana pendidikan. Seluruh pokok dana wakaf digunakan untuk wujud fisik bangunan yang menjadi aset wakaf yayasan, sehingga manfaatnya terus mengalir selama ruang kelas dan masjid digunakan oleh generasi siswa berikutnya.',
            'Wakif dapat berpartisipasi mulai dari paket material, paket luasan 1 meter persegi ruang belajar, maupun nominal bebas sesuai kemampuan, serta dapat mencantumkan wakaf atas nama orang tua atau keluarga tercinta.',
        ],
        usageBreakdown: [
            {
                label: 'Pekerjaan struktur beton, atap, dan dinding ruang kelas',
                percentage: 55,
                amount: 467_500_000,
            },
            {
                label: 'Perluasan ruang shalat utama dan tempat wudhu siswa',
                percentage: 30,
                amount: 255_000_000,
            },
            {
                label: 'Instalasi pencahayaan hemat energi, sirkulasi udara, dan sanitasi',
                percentage: 15,
                amount: 127_500_000,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Dikelola oleh Badan Wakaf Al-Fikri di bawah Yayasan Wakaf Islam Al-Fikri Riau (SK Kemenkumham RI AHU-6809.AH.01.04.TAHUN 2011 tanggal 19 Oktober 2011). Seluruh pokok wakaf dibukukan 100% utuh.',
    },
    {
        id: 'prg-02',
        slug: 'wakaf-mushaf-tahfidz-alfikri',
        title: 'Wakaf Mushaf Al-Quran & Sarana Halaqah Tahfidz Siswa',
        categorySlug: 'pendidikan-quran',
        categoryName: 'Pendidikan & Al-Quran',
        akadType: 'wakaf',
        beneficiaryUnit: 'Program Tahfidz SDIT, SMPIT & SMAIT Al-Fikri',
        summary:
            'Pengadaan mushaf standar pojok tahfidz, meja lipat kayu, dan rak penyimpanan Al-Quran untuk halaqah harian siswa.',
        imageUrl: createArchitecturalSvgDataUri(
            'Mushaf Tahfidz & Sarana Halaqah Siswa',
            'Program Pendidikan Al-Quran TKIT - SMAIT Al-Fikri Riau',
            '#286119',
            'quran',
        ),
        imageAlt:
            'Pratinjau program wakaf mushaf Al-Quran dan sarana halaqah tahfidz siswa',
        targetAmount: 120_000_000,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: 28,
        isUrgent: false,
        minAmount: 50_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-1-mushaf',
                label: '1 Mushaf Tahfidz (Rp 120.000)',
                amount: 120_000,
                unitLabel: '1 mushaf',
                description:
                    'Mushaf Al-Quran khat Utsmani khusus hafalan siswa.',
            },
            {
                id: 'pkg-5-mushaf',
                label: 'Paket 5 Mushaf + Rehal (Rp 600.000)',
                amount: 600_000,
                unitLabel: '5 mushaf + rehal',
                description:
                    'Satu kelompok kecil halaqah lengkap dengan alas baca kayu.',
            },
        ],
        storyParagraphs: [
            'Setiap pagi sebelum pembelajaran akademik dimulai, siswa SDIT, SMPIT, dan SMAIT Al-Fikri mengikuti halaqah tahfidz dan tahsin Al-Quran bersama guru pembimbing.',
            'Pengadaan mushaf pojok standar hafalan dan rak penyimpanan yang layak memastikan setiap siswa memiliki mushaf tetap yang terjaga kerapiannya selama masa belajar di sekolah.',
        ],
        usageBreakdown: [
            {
                label: 'Pengadaan 750 eksemplar Mushaf Tahfidz sampul keras',
                percentage: 75,
                amount: 90_000_000,
            },
            {
                label: 'Pembuatan rak kayu penyimpanan mushaf dan meja lipat halaqah',
                percentage: 25,
                amount: 30_000_000,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Setiap mushaf diberi penanda inventaris wakaf Yayasan Wakaf Islam Al Fikri Riau dan dirawat oleh unit perpustakaan serta koordinator tahfidz.',
    },
    {
        id: 'prg-03',
        slug: 'laboratorium-ipteks-smpit-smait',
        title: 'Wakaf Peralatan Laboratorium IPTEKS & Komputer SMPIT-SMAIT',
        categorySlug: 'infrastruktur-green-school',
        categoryName: 'Infrastruktur & Green School',
        akadType: 'wakaf',
        beneficiaryUnit: 'Unit SMPIT & SMAIT Islamic Green School Al-Fikri',
        summary:
            'Pemenuhan mikroskop optik, perangkat praktikum energi terbarukan, dan unit komputer pembelajaran riset siswa menengah.',
        imageUrl: createArchitecturalSvgDataUri(
            'Laboratorium IPTEKS & Riset Siswa',
            'Sarana Praktikum Sains SMPIT & SMAIT Al-Fikri',
            '#286119',
            'lab',
        ),
        imageAlt:
            'Pratinjau program wakaf peralatan laboratorium IPTEKS SMPIT dan SMAIT Al-Fikri',
        targetAmount: 320_000_000,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: 60,
        isUrgent: false,
        minAmount: 50_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-kit-sains',
                label: '1 Kit Praktikum Sains (Rp 250.000)',
                amount: 250_000,
                unitLabel: '1 kit praktikum',
                description: 'Alat ukur dasar fisika, biologi, dan lingkungan.',
            },
            {
                id: 'pkg-mikroskop',
                label: '1 Unit Mikroskop Binokuler (Rp 1.500.000)',
                amount: 1_500_000,
                unitLabel: '1 unit mikroskop',
                description: 'Mikroskop pengamatan laboratorium biologi SMAIT.',
            },
        ],
        storyParagraphs: [
            'Kurikulum Islamic Green School mengintegrasikan ketakwaan dengan penguasaan ilmu pengetahuan dan teknologi (IPTEKS). Siswa SMPIT dan SMAIT secara rutin melakukan pengamatan kualitas air, tanah, serta eksperimen sains dasar.',
            'Wakaf perangkat laboratorium menjadi aset inventaris pendidikan berumur panjang yang dipakai lintas angkatan siswa.',
        ],
        usageBreakdown: [
            {
                label: 'Perangkat mikroskop, kit biologi lingkungan, dan alat ukur fisika',
                percentage: 50,
                amount: 160_000_000,
            },
            {
                label: 'Unit komputer praktikum pemrograman dan literasi digital',
                percentage: 40,
                amount: 128_000_000,
            },
            {
                label: 'Meja kerja tahan bahan kimia dan lemari pengaman alat',
                percentage: 10,
                amount: 32_000_000,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Peralatan dicatat dalam daftar aset wakaf sarana pendidikan Yayasan Wakaf Islam Al Fikri Riau.',
    },
    {
        id: 'prg-04',
        slug: 'wakaf-produktif-koperasi-pendidikan',
        title: 'Wakaf Produktif Gerai Koperasi & Kantin Sehat Kampus Al-Fikri',
        categorySlug: 'wakaf-produktif',
        categoryName: 'Wakaf Produktif',
        akadType: 'wakaf',
        beneficiaryUnit: 'Badan Wakaf Al-Fikri & Dana Abadi Beasiswa',
        summary:
            'Pengembangan ruang usaha koperasi sekolah dan kantin sehat bebas sampah plastik yang surplus bersihnya disalurkan untuk beasiswa siswa.',
        imageUrl: createArchitecturalSvgDataUri(
            'Gerai Koperasi & Kantin Sehat Kampus',
            'Unit Wakaf Produktif Badan Wakaf Al-Fikri',
            '#286119',
            'cooperative',
        ),
        imageAlt:
            'Pratinjau program wakaf produktif gerai koperasi dan kantin sehat kampus Al-Fikri',
        targetAmount: 450_000_000,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: 75,
        isUrgent: false,
        minAmount: 50_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-slot-produktif',
                label: '1 Slot Wakaf Produktif (Rp 200.000)',
                amount: 200_000,
                unitLabel: '1 slot wakaf',
                description:
                    'Partisipasi pengadaan etalase dan peralatan kantin sehat.',
            },
            {
                id: 'pkg-booth-kantin',
                label: '1 Paket Gerai Kantin Sehat (Rp 1.000.000)',
                amount: 1_000_000,
                unitLabel: '1 paket gerai',
                description:
                    'Konstruksi gerai higienis dan instalasi air bersih.',
            },
        ],
        storyParagraphs: [
            'Wakaf produktif menjaga pokok dana dalam bentuk fasilitas usaha nyata di dalam kompleks sekolah. Koperasi dan kantin sehat melayani kebutuhan harian ratusan siswa, guru, dan wali murid dengan standar pangan higienis dan ramah lingkungan.',
            'Surplus hasil pengelolaan unit usaha ini disalurkan secara berkala untuk mensubsidi biaya pendidikan siswa yatim/dhuafa serta pemeliharaan fasilitas masjid sekolah.',
        ],
        usageBreakdown: [
            {
                label: 'Renovasi ruang gerai koperasi dan blok kantin sehat terpadu',
                percentage: 65,
                amount: 292_500_000,
            },
            {
                label: 'Peralatan pendingin, etalase buku/seragam, dan instalasi sanitasi',
                percentage: 35,
                amount: 157_500_000,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Pokok aset wakaf produktif tidak diperjualbelikan; hasil usaha bersih diaudit oleh Dewan Pengawas Yayasan.',
    },
    {
        id: 'prg-05',
        slug: 'beasiswa-pendidikan-yatim-dhuafa',
        title: 'Infaq Beasiswa Pendidikan Siswa Yatim & Dhuafa Berprestasi',
        categorySlug: 'infaq-sosial',
        categoryName: 'Infaq & Sosial',
        akadType: 'infaq',
        beneficiaryUnit: 'UPZ Al-Fikri - Siswa TKIT, SDIT, SMPIT & SMAIT',
        summary:
            'Bantuan biaya SPP, perlengkapan sekolah, dan pembinaan akademik bagi siswa yatim dan keluarga prasejahtera di lingkungan Al-Fikri.',
        imageUrl: createArchitecturalSvgDataUri(
            'Beasiswa Siswa Yatim & Dhuafa',
            'Program Infaq Pendidikan UPZ Al-Fikri Riau',
            '#286119',
            'scholarship',
        ),
        imageAlt:
            'Pratinjau program infaq beasiswa pendidikan siswa yatim dan dhuafa Al-Fikri',
        targetAmount: 240_000_000,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: 35,
        isUrgent: false,
        minAmount: 25_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-perlengkapan',
                label: 'Paket Buku & Perlengkapan (Rp 100.000)',
                amount: 100_000,
                unitLabel: '1 paket buku',
                description:
                    'Dukungan buku pelajaran dan alat tulis semester berjalan.',
            },
            {
                id: 'pkg-spp-bulan',
                label: 'Subsidi SPP 1 Bulan Siswa (Rp 350.000)',
                amount: 350_000,
                unitLabel: '1 siswa / bulan',
                description: 'Bantuan biaya pendidikan bulanan siswa binaan.',
            },
        ],
        storyParagraphs: [
            'Melalui Unit Pengumpul Zakat (UPZ) Al-Fikri, dana infaq pendidikan disalurkan langsung untuk menjaga keberlanjutan sekolah anak-anak yatim dan dhuafa agar tidak terputus di tengah jalan.',
            'Berbeda dengan akad wakaf yang pokoknya ditahan sebagai aset tetap, dana infaq pada program ini langsung dibelanjakan untuk melunasi SPP, buku ajar, dan seragam siswa penerima manfaat setiap semester.',
        ],
        usageBreakdown: [
            {
                label: 'Subsidi biaya pendidikan bulanan (SPP) siswa binaan',
                percentage: 75,
                amount: 180_000_000,
            },
            {
                label: 'Buku pelajaran, mushaf pribadi, dan seragam sekolah',
                percentage: 25,
                amount: 60_000_000,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Dana diterima dengan akad Infaq Pendidikan dan disalurkan langsung oleh UPZ Al-Fikri.',
    },
    {
        id: 'prg-06',
        slug: 'infaq-pendidikan-dakwah',
        title: 'Infaq Operasional Pendidikan, Dakwah & Sosial UPZ Al-Fikri',
        categorySlug: 'infaq-sosial',
        categoryName: 'Infaq & Sosial',
        akadType: 'infaq',
        beneficiaryUnit: 'UPZ Al-Fikri & Syiar Dakwah Masyarakat Riau',
        summary:
            'Program infaq terbuka tanpa batas waktu untuk mendukung kajian keislaman, pembinaan guru Al-Quran, dan bantuan sosial kemasyarakatan.',
        imageUrl: createArchitecturalSvgDataUri(
            'Infaq Pendidikan, Dakwah & Sosial',
            'Penyaluran Terbuka UPZ Yayasan Wakaf Islam Al Fikri Riau',
            '#286119',
            'infaq',
        ),
        imageAlt:
            'Pratinjau program infaq operasional pendidikan dan dakwah UPZ Al-Fikri',
        targetAmount: null,
        collectedAmount: 0,
        donorCount: 0,
        daysRemaining: null,
        isUrgent: false,
        minAmount: 10_000,
        allowCustomAmount: true,
        status: 'active',
        packages: [
            {
                id: 'pkg-infaq-25k',
                label: 'Infaq Harian (Rp 25.000)',
                amount: 25_000,
                unitLabel: 'infaq rutin',
            },
            {
                id: 'pkg-infaq-100k',
                label: 'Infaq Pembinaan Guru Quran (Rp 100.000)',
                amount: 100_000,
                unitLabel: 'tunjangan dakwah',
            },
            {
                id: 'pkg-infaq-250k',
                label: 'Infaq Kegiatan Sosial & Kajian (Rp 250.000)',
                amount: 250_000,
                unitLabel: 'paket dakwah',
            },
        ],
        storyParagraphs: [
            'Program Infaq Pendidikan, Dakwah, dan Sosial ini disiapkan bagi donatur yang ingin menyalurkan infaq kapan saja dengan nominal fleksibel mulai dari Rp 10.000.',
            'Dana yang terhimpun digunakan untuk operasional kajian majelis ilmu di lingkungan Al-Fikri, insentif pembina tahfidz, serta tanggap sosial masyarakat sekitar Pekanbaru.',
        ],
        usageBreakdown: [
            {
                label: 'Dukungan kesejahteraan guru Al-Quran dan pembina halaqah',
                percentage: 50,
                amount: null,
            },
            {
                label: 'Penyelenggaraan kajian keluarga muslim dan literasi wakaf',
                percentage: 30,
                amount: null,
            },
            {
                label: 'Santunan sosial darurat bagi warga sekitar sekolah',
                percentage: 20,
                amount: null,
            },
        ],
        updates: [],
        recentDonors: [],
        legalNote:
            'Dana infaq umum dicatat secara transparan dalam pembukuan UPZ Al-Fikri di bawah pengawasan Yayasan Wakaf Islam Al Fikri Riau.',
    },
];

export const MOCK_PROGRAM_SUMMARIES: ProgramSummary[] = MOCK_PROGRAMS.map(
    ({
        storyParagraphs: _storyParagraphs,
        usageBreakdown: _usageBreakdown,
        updates: _updates,
        recentDonors: _recentDonors,
        legalNote: _legalNote,
        ...summary
    }) => summary,
);

export const PAYMENT_CHANNELS: PaymentChannelOption[] = [
    {
        code: 'qris',
        group: 'qris',
        label: 'QRIS Nasional (Semua Mobile Banking Syariah & E-Wallet)',
        shortNote:
            'Verifikasi otomatis seketika, mendukung BSI Mobile, Muamalat DIN, GoPay, ShopeePay, OVO, Dana.',
        feeType: 'percent',
        feeValue: 0.7,
        expiryMinutes: 15,
        instructions: [
            'Buka aplikasi mobile banking syariah (BSI Mobile, Muamalat DIN) atau e-wallet Anda.',
            'Pilih menu Bayar / Scan QRIS lalu arahkan kamera ke kode QR pada layar ini.',
            'Periksa nama merchant Badan Wakaf Al-Fikri dan nominal tagihan, lalu konfirmasi PIN Anda.',
            'Status pembayaran akan terverifikasi otomatis tanpa perlu mengunggah bukti transfer manual.',
        ],
    },
    {
        code: 'va_bsi',
        group: 'va',
        label: 'BSI Virtual Account (Bank Syariah Indonesia)',
        shortNote:
            'Dicek otomatis 24 jam secara terhubung via BYOND / BSI Mobile.',
        feeType: 'flat',
        feeValue: 4_000,
        expiryMinutes: 1_440,
        instructions: [
            'Buka aplikasi BYOND / BSI Mobile, pilih menu Bayar > Institusi / Akademik / Pembayaran Virtual Account.',
            'Masukkan nomor Virtual Account BSI yang tertera pada halaman tagihan ini.',
            'Pastikan rincian nama wakif dan jumlah tagihan sesuai, kemudian masukkan PIN BSI Mobile Anda.',
        ],
    },
    {
        code: 'va_muamalat',
        group: 'va',
        label: 'Bank Muamalat Virtual Account',
        shortNote: 'Pembayaran melalui Muamalat DIN atau jaringan ATM syariah.',
        feeType: 'flat',
        feeValue: 4_000,
        expiryMinutes: 1_440,
        instructions: [
            'Buka aplikasi Muamalat DIN, pilih menu Bayar / Virtual Account.',
            'Masukkan kode bayar / nomor Virtual Account Bank Muamalat.',
            'Periksa rincian tagihan dan selesaikan dengan TinyPIN / Password transaksi.',
        ],
    },
];

export const MOCK_TRANSPARENCY_LEDGER: TransparencyLedgerSummary = {
    periodLabel: 'Rekapitulasi Buku Besar Yayasan Wakaf Islam Al-Fikri Riau',
    isMockDataset: false,
    totalCollected: 0,
    totalDisbursed: 0,
    managedBalance: 0,
    totalWakifCount: 0,
    fundsComparison: [
        {
            fundType: 'wakaf',
            label: 'Pos Dana Wakaf (Sarana Pendidikan & Wakaf Produktif)',
            principleNote:
                'Pokok dana dijaga 100% untuk perwujudan aset tetap (ruang kelas, masjid, mushaf, laboratorium, dan gerai produktif). Biaya gateway pembayaran dicatat terpisah.',
            collectedAmount: 0,
            disbursedAmount: 0,
            managedBalance: 0,
        },
        {
            fundType: 'infaq',
            label: 'Pos Dana Infaq (Beasiswa Yatim/Dhuafa & Operasional Dakwah)',
            principleNote:
                'Disalurkan langsung secara berkala melalui UPZ Al-Fikri untuk subsidi biaya pendidikan siswa prasejahtera, buku ajar, dan kegiatan dakwah.',
            collectedAmount: 0,
            disbursedAmount: 0,
            managedBalance: 0,
        },
    ],
    disbursements: [],
};

export const MOCK_FAQS: FaqItem[] = [
    {
        id: 'faq-01',
        category: 'wakaf-infaq',
        question:
            'Apa perbedaan mendasar antara program Wakaf dan Infaq di Yayasan Al Fikri Riau?',
        answer: 'Wakaf mengharuskan pokok dana dijaga keutuhannya untuk diwujudkan menjadi aset berwujud yang bertahan lama (seperti ruang belajar, masjid sekolah, mushaf, laboratorium, atau gerai wakaf produktif) dan memerlukan pernyataan Ikrar Wakaf. Sedangkan Infaq tidak menahan pokok dana sehingga dapat langsung disalurkan untuk membiayai beasiswa SPP siswa yatim/dhuafa, buku pelajaran, serta operasional dakwah melalui UPZ Al-Fikri.',
    },
    {
        id: 'faq-02',
        category: 'pembayaran',
        question:
            'Bagaimana cara kerja pembayaran QRIS dan Virtual Account otomatis?',
        answer: 'Setelah Anda mengisi nominal dan data wakif pada halaman checkout, sistem menerbitkan kode QRIS atau nomor Virtual Account Bank Syariah (BSI & Bank Muamalat) melalui gerbang pembayaran otomatis. Begitu pembayaran diselesaikan dari aplikasi bank atau e-wallet Anda, status transaksi diperbarui otomatis tanpa perlu mengirim bukti transfer manual.',
    },
    {
        id: 'faq-03',
        category: 'wakaf-infaq',
        question:
            'Bagaimana proses berwakaf langsung di halaman detail program?',
        answer: 'Anda cukup memilih paket atau mengisi nominal pada halaman detail program, lalu klik Wakaf Sekarang. Jendela modal akan muncul untuk mengisi nama, nomor WhatsApp, dan memilih QRIS atau Virtual Account tanpa berpindah halaman.',
    },
    {
        id: 'faq-04',
        category: 'privasi-bukti',
        question:
            'Apakah saya harus membuat akun atau login untuk berwakaf dan mengunduh bukti setoran?',
        answer: 'Tidak perlu membuat akun atau kata sandi. Anda dapat langsung berwakaf dalam tiga langkah singkat. Setelah selesai, Anda dapat menyimpan atau mencetak Bukti Setoran dan Sertifikat Apresiasi Wakaf langsung dari halaman status pembayaran, atau mencarinya kembali kapan saja di menu Cek Donasi menggunakan kombinasi Nomor Referensi Invoice dan Nomor WhatsApp Anda.',
    },
    {
        id: 'faq-05',
        category: 'privasi-bukti',
        question:
            'Apakah saya bisa menyembunyikan nama sebagai Hamba Allah atau berwakaf atas nama orang tua?',
        answer: 'Bisa. Anda cukup mencentang opsi Sembunyikan nama sebagai Hamba Allah agar daftar wakif di halaman publik menampilkan Hamba Allah, sementara Sertifikat Apresiasi Wakaf tetap dapat mencantumkan nama asli atau nama orang tua/keluarga yang Anda niatkan pada kolom Wakaf atas nama.',
    },
    {
        id: 'faq-06',
        category: 'privasi-bukti',
        question:
            'Bagaimana perlindungan data pribadi nomor WhatsApp dan email saya?',
        answer: 'Sesuai prinsip pelindungan data pribadi (UU PDP), nomor WhatsApp dan alamat email wakif tidak pernah ditampilkan pada daftar donatur publik maupun URL terbuka. Halaman Cek Donasi juga mewajibkan kecocokan nomor referensi sekaligus nomor WhatsApp agar rincian transaksi tidak dapat dibuka oleh pihak lain.',
    },
];

export const MOCK_BANNERS: BannerItem[] = [
    {
        id: 'banner-01',
        imageUrl: '/assets/banners/banner-wakaf-sarana.svg',
        imageAlt:
            'Banner wakaf pembangunan ruang kelas dan masjid Islamic Green School Al-Fikri',
        linkUrl: '/program/pembangunan-masjid-green-school',
    },
    {
        id: 'banner-02',
        imageUrl: '/assets/banners/banner-wakaf-mushaf.svg',
        imageAlt: 'Banner wakaf mushaf Al-Quran untuk halaqah tahfidz',
        linkUrl: '/program/wakaf-mushaf-tahfidz-alfikri',
    },
    {
        id: 'banner-03',
        imageUrl: '/assets/banners/banner-infaq-beasiswa.svg',
        imageAlt: 'Banner infaq beasiswa siswa yatim dan dhuafa',
        linkUrl: '/program/beasiswa-pendidikan-yatim-dhuafa',
    },
];

export function findProgramBySlug(slug: string): ProgramDetail | undefined {
    return MOCK_PROGRAMS.find((item) => item.slug === slug);
}

export function findPaymentChannelByCode(
    code: string,
): PaymentChannelOption | undefined {
    return PAYMENT_CHANNELS.find((item) => item.code === code);
}

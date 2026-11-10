import { Head, Link } from '@inertiajs/react';
import { ArrowRightIcon, CheckIcon, LockIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { AnimatedProgramGrid } from '@/components/waqaf/animated-program-grid';
import { CategoryTabs } from '@/components/waqaf/category-tabs';
import { HeroBannerSlider } from '@/components/waqaf/hero-banner-slider';
import {
    MOCK_BANNERS,
    MOCK_PROGRAM_SUMMARIES,
    MOCK_TRANSPARENCY_LEDGER,
    PROGRAM_CATEGORIES,
} from '@/data/mock-waqaf';
import { formatCompactRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { HomePageProps, ProgramCategorySlug } from '@/types/waqaf';

const LIVE_DONOR_TICKER = [
    {
        name: 'H. Ahmad Fauzi',
        detail: 'Rp 35.000.000 · Wakaf Masjid Green School',
    },
    {
        name: 'Hj. Siti Rahmah',
        detail: 'Rp 25.000.000 · Wakaf Pembangunan Serambi',
    },
    {
        name: 'dr. H. Hendra Wijaya',
        detail: 'Rp 15.000.000 · Wakaf Mushaf Tahfidz',
    },
    {
        name: 'dr. Farida Hanum',
        detail: 'Rp 15.000.000 · Infaq Beasiswa Yatim',
    },
    {
        name: 'Hamba Allah',
        detail: 'Rp 10.000.000 · Wakaf Lab IPTEKS',
    },
    {
        name: 'Ir. Hendra Pratama',
        detail: 'Rp 10.000.000 · Infaq Pendidikan & Dakwah',
    },
];

const MONTHLY_CHART_DATA = [
    { month: 'Jan', amountMillions: 15, heightPercent: 20 },
    { month: 'Feb', amountMillions: 22, heightPercent: 28 },
    { month: 'Mar', amountMillions: 35, heightPercent: 45 },
    { month: 'Apr', amountMillions: 55, heightPercent: 62 },
    { month: 'Mei', amountMillions: 85, heightPercent: 85 },
    { month: 'Jun', amountMillions: 110, heightPercent: 95 },
] as const;

export default function PublicHomePage({
    banners = MOCK_BANNERS,
    categories = PROGRAM_CATEGORIES,
    programs = MOCK_PROGRAM_SUMMARIES,
    ledger,
    transparencySummary = ledger ?? MOCK_TRANSPARENCY_LEDGER,
    recentDonors,
}: HomePageProps) {
    const tickerList =
        recentDonors && recentDonors.length > 0
            ? recentDonors
            : LIVE_DONOR_TICKER;
    const shouldReduceMotion = useReducedMotion();
    const [activeCategory, setActiveCategory] = useState<
        ProgramCategorySlug | 'semua'
    >('semua');
    const [activeHowStep, setActiveHowStep] = useState<0 | 1 | 2>(0);
    const [selectedBarIndex, setSelectedBarIndex] = useState<number>(5);

    const countsByCategory = useMemo(() => {
        const counts: Partial<Record<ProgramCategorySlug | 'semua', number>> = {
            semua: programs.length,
        };

        for (const category of categories) {
            counts[category.slug] = programs.filter(
                (item) => item.categorySlug === category.slug,
            ).length;
        }

        return counts;
    }, [categories, programs]);

    const filteredPrograms = useMemo(() => {
        if (activeCategory === 'semua') {
            return programs;
        }

        return programs.filter((item) => item.categorySlug === activeCategory);
    }, [activeCategory, programs]);

    const selectedBar = MONTHLY_CHART_DATA[selectedBarIndex];

    return (
        <>
            <Head title="Katalog Program Wakaf & Infaq" />

            {/* Banner (gambar saja) + Basmalah + Running Text */}
            <section className="bg-white">
                <div className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
                    <HeroBannerSlider banners={banners} />

                    <div className="mt-9 mb-2 text-center sm:mt-12 sm:mb-3">
                        <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-2xl font-bold text-[#286119] sm:text-3xl"
                        >
                            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </p>
                    </div>
                </div>

                {tickerList.length > 0 && (
                    <div
                        aria-label="Daftar wakif dan donatur terbaru"
                        className="waqaf-marquee-wrap bg-[#0B2216] py-3.5"
                    >
                        <div className="waqaf-fade-x overflow-hidden">
                            <div className="waqaf-marquee flex w-max">
                                {[0, 1].map((dupIdx) => (
                                    <ul
                                        key={dupIdx}
                                        aria-hidden={dupIdx === 1}
                                        className="flex shrink-0 items-center gap-10 pr-10 text-sm text-slate-300"
                                    >
                                        {tickerList.map((donor, idx) => (
                                            <li
                                                key={`${dupIdx}-${idx}`}
                                                className="flex items-center gap-2.5 whitespace-nowrap"
                                            >
                                                <span className="size-1.5 rounded-full bg-[#6BB33A]" />
                                                <span className="font-semibold text-white">
                                                    {donor.name}
                                                </span>
                                                <span className="tabular-nums">
                                                    {donor.detail}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Kategori + katalog dengan transisi filter */}
            <section
                id="program"
                aria-labelledby="heading-program"
                className="scroll-mt-20 bg-[#F8FAFC] py-14 sm:py-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <h2
                            id="heading-program"
                            className="font-display text-2xl font-extrabold tracking-tight text-[#10325E] sm:text-3xl"
                        >
                            Program Wakaf & Infaq
                        </h2>
                        <Link
                            href="/program"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#286119] hover:underline"
                        >
                            <span>Lihat semua program</span>
                            <ArrowRightIcon className="size-4" />
                        </Link>
                    </div>

                    <div className="mt-6">
                        <CategoryTabs
                            categories={categories}
                            activeCategory={activeCategory}
                            onSelect={setActiveCategory}
                            countsByCategory={countsByCategory}
                        />
                    </div>

                    <div className="mt-8">
                        {filteredPrograms.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                                <p className="font-display text-base font-bold text-[#10325E]">
                                    Belum ada program pada kategori ini
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setActiveCategory('semua')}
                                    className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#10325E]"
                                >
                                    Tampilkan semua program
                                </button>
                            </div>
                        ) : (
                            <AnimatedProgramGrid programs={filteredPrograms} />
                        )}
                    </div>
                </div>
            </section>

            {/* Tiga langkah interaktif ("Bismillah, tiga langkah saja") */}
            <section
                id="cara-berwakaf"
                aria-labelledby="heading-cara-berwakaf"
                className="scroll-mt-20 bg-white py-16 sm:py-24"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
                        <div className="lg:sticky lg:top-28 lg:col-span-5">
                            <h2
                                id="heading-cara-berwakaf"
                                className="font-display text-3xl leading-tight font-extrabold tracking-tight text-[#10325E] sm:text-4xl"
                            >
                                Bismillah, tiga langkah saja.
                            </h2>
                            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                                Klik atau arahkan kursor pada tahapan di samping
                                untuk melihat pratinjau alur pembayaran otomatis
                                hingga terbitnya Sertifikat Apresiasi Wakaf.
                            </p>

                            {/* Interactive Visual Mockup Card */}
                            <div className="relative mt-8 min-h-[340px]">
                                <AnimatePresence mode="wait">
                                    {activeHowStep === 0 && (
                                        <motion.div
                                            key="step-0"
                                            initial={
                                                shouldReduceMotion
                                                    ? false
                                                    : { opacity: 0, y: 16 }
                                            }
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={
                                                shouldReduceMotion
                                                    ? undefined
                                                    : { opacity: 0, y: -16 }
                                            }
                                            transition={{ duration: 0.25 }}
                                            className="rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs"
                                        >
                                            <p className="text-xs font-bold tracking-wider text-[#3D7C20] uppercase">
                                                Langkah 1 · Pilih Paket &
                                                Nominal
                                            </p>
                                            <p className="font-display mt-2 text-lg font-bold text-[#10325E]">
                                                Wakaf Ruang Belajar & Masjid
                                            </p>
                                            <div className="mt-4 grid grid-cols-2 gap-3">
                                                <div className="rounded-xl border-2 border-[#3D7C20] bg-white p-3.5">
                                                    <p className="text-xs text-slate-500">
                                                        1 m2 ruang belajar
                                                    </p>
                                                    <p className="font-display mt-0.5 font-bold text-[#10325E] tabular-nums">
                                                        Rp 350.000
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                                                    <p className="text-xs text-slate-500">
                                                        Paket Material
                                                    </p>
                                                    <p className="font-display mt-0.5 font-bold text-[#10325E] tabular-nums">
                                                        Rp 150.000
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                                                    <p className="text-xs text-slate-500">
                                                        1 Titik Struktur
                                                    </p>
                                                    <p className="font-display mt-0.5 font-bold text-[#10325E] tabular-nums">
                                                        Rp 1.000.000
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5">
                                                    <p className="text-xs text-slate-500">
                                                        Nominal Bebas
                                                    </p>
                                                    <p className="font-display font-bold text-slate-400">
                                                        Mulai Rp 50rb
                                                    </p>
                                                </div>
                                            </div>
                                            <Link
                                                href="/program/pembangunan-masjid-green-school"
                                                className="mt-5 block rounded-xl bg-[#3D7C20] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#286119]"
                                            >
                                                Lihat Rincian Program &amp;
                                                Wakaf
                                            </Link>
                                        </motion.div>
                                    )}

                                    {activeHowStep === 1 && (
                                        <motion.div
                                            key="step-1"
                                            initial={
                                                shouldReduceMotion
                                                    ? false
                                                    : { opacity: 0, y: 16 }
                                            }
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={
                                                shouldReduceMotion
                                                    ? undefined
                                                    : { opacity: 0, y: -16 }
                                            }
                                            transition={{ duration: 0.25 }}
                                            className="rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs"
                                        >
                                            <p className="text-xs font-bold tracking-wider text-[#3D7C20] uppercase">
                                                Langkah 2 · Data Wakif & Ikrar
                                            </p>
                                            <div className="mt-4 flex flex-col gap-3">
                                                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#1E293B]">
                                                    H. Ahmad Fauzi (a.n.
                                                    Almarhum Ayahanda)
                                                </div>
                                                <div className="rounded-xl border border-[#D9A334]/50 bg-[#FBF3E1] p-4 text-xs leading-relaxed text-[#5C4310]">
                                                    <p
                                                        dir="rtl"
                                                        lang="ar"
                                                        className="font-arabic text-right text-lg text-[#0F1F33]"
                                                    >
                                                        وَقَفْتُ هَذَا الْمَالَ لِلَّهِ تَعَالَى
                                                    </p>
                                                    <p className="mt-1 font-semibold">
                                                        Ikrar Wakaf Digital:
                                                    </p>
                                                    <p>
                                                        Saya mewakafkan harta
                                                        ini semata-mata karena
                                                        Allah Ta'ala melalui
                                                        Badan Wakaf Al-Fikri.
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-semibold text-[#286119]">
                                                    <span className="inline-flex size-4 items-center justify-center rounded bg-[#3D7C20] text-white">
                                                        <CheckIcon className="size-3" />
                                                    </span>
                                                    <span>
                                                        Saya menyetujui Ikrar
                                                        Wakaf & Privasi UU PDP
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {activeHowStep === 2 && (
                                        <motion.div
                                            key="step-2"
                                            initial={
                                                shouldReduceMotion
                                                    ? false
                                                    : { opacity: 0, y: 16 }
                                            }
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={
                                                shouldReduceMotion
                                                    ? undefined
                                                    : { opacity: 0, y: -16 }
                                            }
                                            transition={{ duration: 0.25 }}
                                            className="rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs"
                                        >
                                            <p className="text-xs font-bold tracking-wider text-[#3D7C20] uppercase">
                                                Langkah 3 · Pembayaran &
                                                Sertifikat
                                            </p>
                                            <div className="mt-4 rounded-xl bg-[#0B2216] p-5 text-white">
                                                <div className="flex items-center justify-between text-xs text-slate-300">
                                                    <span>
                                                        Invoice AF-2611-000089
                                                    </span>
                                                    <span className="rounded-full bg-[#4F9A2A] px-2 py-0.5 text-[10px] font-bold text-white">
                                                        QRIS / VA Otomatis
                                                    </span>
                                                </div>
                                                <p className="mt-2 text-xs text-slate-300">
                                                    Pokok Wakaf Diterima 100%
                                                    Utuh
                                                </p>
                                                <p className="font-display mt-1 text-2xl font-bold text-[#A5D27F] tabular-nums">
                                                    Rp 350.000
                                                </p>
                                                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                                                    <span>
                                                        Sertifikat Wakaf
                                                    </span>
                                                    <span className="font-semibold text-white">
                                                        SAW/BW-AF/2026/000089
                                                    </span>
                                                </div>
                                            </div>
                                            <Link
                                                href="/donasi/01J9AFDEMO02"
                                                className="mt-4 block rounded-xl border border-slate-300 bg-white py-2.5 text-center text-xs font-semibold text-[#10325E] hover:border-[#10325E]"
                                            >
                                                Lihat Contoh Sertifikat Lunas →
                                            </Link>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        <ol className="flex flex-col gap-4 lg:col-span-7">
                            {(
                                [
                                    {
                                        stepIndex: 0 as const,
                                        num: '01',
                                        title: 'Pilih program dan paket wakaf',
                                        desc: 'Ambil paket satuan yang jelas wujudnya seperti 1 m2 ruang belajar atau 1 mushaf Al-Quran, atau ketik nominal sendiri. Anda juga dapat mencantumkan wakaf atas nama orang tua.',
                                        tags: [
                                            'Paket Satuan',
                                            'Nominal Bebas',
                                            'Wakaf Atas Nama Orang Tua',
                                        ],
                                    },
                                    {
                                        stepIndex: 1 as const,
                                        num: '02',
                                        title: 'Isi data wakif dan lafazkan ikrar digital',
                                        desc: 'Cukup nama dan nomor WhatsApp tanpa wajib membuat akun. Anda dapat menyembunyikan nama sebagai Hamba Allah, menitipkan doa, dan menyetujui lafaz Ikrar Wakaf.',
                                        tags: [
                                            'Opsi Hamba Allah',
                                            'Lafaz Arab & Indonesia',
                                            'Patuh UU PDP',
                                        ],
                                    },
                                    {
                                        stepIndex: 2 as const,
                                        num: '03',
                                        title: 'Bayar otomatis, langsung cetak sertifikat',
                                        desc: 'Mendukung QRIS Nasional dan Virtual Account Bank Syariah (BSI & Bank Muamalat). Status terverifikasi otomatis dan Sertifikat Apresiasi Wakaf langsung terbit.',
                                        tags: [
                                            'QRIS & Virtual Account',
                                            'Verifikasi Otomatis',
                                            'Sertifikat PDF Siap Cetak',
                                        ],
                                    },
                                ] as const
                            ).map((item) => {
                                const isCurrent =
                                    activeHowStep === item.stepIndex;

                                return (
                                    <li key={item.num}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveHowStep(item.stepIndex)
                                            }
                                            onMouseEnter={() =>
                                                setActiveHowStep(item.stepIndex)
                                            }
                                            className={cn(
                                                'flex w-full cursor-pointer gap-5 rounded-[22px] border p-6 text-left transition duration-300 sm:gap-7 sm:p-8',
                                                isCurrent
                                                    ? 'border-[#3D7C20] bg-[#F2F9EC]/60'
                                                    : 'border-slate-200 bg-white opacity-75 hover:opacity-100',
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'font-display text-3xl font-extrabold tabular-nums sm:text-4xl',
                                                    isCurrent
                                                        ? 'text-[#3D7C20]'
                                                        : 'text-slate-300',
                                                )}
                                            >
                                                {item.num}
                                            </span>
                                            <div>
                                                <h3 className="font-display text-lg font-bold text-[#10325E] sm:text-xl">
                                                    {item.title}
                                                </h3>
                                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                                    {item.desc}
                                                </p>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {item.tags.map((tag) => (
                                                        <span
                                                            key={tag}
                                                            className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#286119] ring-1 ring-[#3D7C20]/25"
                                                        >
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </div>
            </section>

            {/* Transparansi + grafik */}
            <section
                id="transparansi"
                aria-labelledby="heading-transparansi-chart"
                className="scroll-mt-20 border-t border-slate-200 bg-[#F8FAFC] py-14 sm:py-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-5">
                            <h2
                                id="heading-transparansi-chart"
                                className="font-display text-2xl font-extrabold tracking-tight text-[#10325E] sm:text-3xl"
                            >
                                Setiap rupiah tercatat, setiap penyaluran
                                dilaporkan.
                            </h2>

                            <dl className="mt-6 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
                                <div className="flex items-baseline justify-between gap-4 py-3.5">
                                    <dt className="text-sm text-slate-600">
                                        Total terkumpul (simulasi)
                                    </dt>
                                    <dd className="font-display text-lg font-bold text-[#10325E] tabular-nums">
                                        {formatCompactRupiah(
                                            transparencySummary.totalCollected,
                                        )}
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4 py-3.5">
                                    <dt className="text-sm text-slate-600">
                                        Sudah tersalurkan
                                    </dt>
                                    <dd className="font-display text-lg font-bold text-[#3D7C20] tabular-nums">
                                        {formatCompactRupiah(
                                            transparencySummary.totalDisbursed,
                                        )}
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4 py-3.5">
                                    <dt className="text-sm text-slate-600">
                                        Saldo dikelola
                                    </dt>
                                    <dd className="font-display text-lg font-bold text-[#10325E] tabular-nums">
                                        {formatCompactRupiah(
                                            transparencySummary.managedBalance,
                                        )}
                                    </dd>
                                </div>
                            </dl>

                            <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                                <LockIcon className="size-3.5 shrink-0 text-[#3D7C20]" />
                                <span>
                                    Data kontak wakif dilindungi sesuai UU
                                    Pelindungan Data Pribadi (UU PDP).
                                </span>
                            </p>

                            <Link
                                href="/transparansi"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#10325E] px-4 py-2.5 text-xs font-bold text-[#10325E] transition duration-200 hover:bg-[#10325E] hover:text-white"
                            >
                                <span>Buka laporan dan bukti penyaluran</span>
                                <ArrowRightIcon className="size-3.5" />
                            </Link>
                        </div>

                        <div className="rounded-[24px] border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="font-display text-lg font-bold text-[#10325E]">
                                        Penghimpunan per bulan
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Simulasi, klik batang untuk melihat
                                        nominal
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#F2F9EC] px-3 py-1 text-xs font-bold text-[#286119] tabular-nums">
                                    {selectedBar.month}: Rp{' '}
                                    {selectedBar.amountMillions} Juta
                                </span>
                            </div>

                            <div
                                role="group"
                                aria-label="Grafik donasi bulanan"
                                className="mt-8 grid h-48 grid-cols-6 items-end gap-3 border-b border-slate-200 sm:gap-5"
                            >
                                {MONTHLY_CHART_DATA.map((col, idx) => (
                                    <button
                                        key={col.month}
                                        type="button"
                                        onClick={() => setSelectedBarIndex(idx)}
                                        onMouseEnter={() =>
                                            setSelectedBarIndex(idx)
                                        }
                                        aria-label={`Bulan ${col.month}: Rp ${col.amountMillions} juta`}
                                        className="flex h-full cursor-pointer flex-col justify-end focus-visible:outline-hidden"
                                    >
                                        <motion.div
                                            initial={
                                                shouldReduceMotion
                                                    ? false
                                                    : { height: 0 }
                                            }
                                            whileInView={{
                                                height: `${col.heightPercent}%`,
                                            }}
                                            viewport={{ once: true }}
                                            transition={{
                                                duration: 0.7,
                                                delay: idx * 0.06,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            className={cn(
                                                'w-full rounded-t-xl transition-colors duration-200',
                                                idx === selectedBarIndex
                                                    ? 'bg-[#3D7C20]'
                                                    : 'bg-slate-200 hover:bg-[#3D7C20]/60',
                                            )}
                                        />
                                    </button>
                                ))}
                            </div>

                            <div className="mt-2.5 grid grid-cols-6 gap-3 text-center text-xs font-semibold text-slate-500 sm:gap-5">
                                {MONTHLY_CHART_DATA.map((col, idx) => (
                                    <span
                                        key={col.month}
                                        className={cn(
                                            idx === selectedBarIndex &&
                                                'font-bold text-[#286119]',
                                        )}
                                    >
                                        {col.month}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

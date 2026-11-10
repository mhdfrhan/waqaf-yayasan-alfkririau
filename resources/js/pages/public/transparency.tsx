import { Head, Link } from '@inertiajs/react';
import { ImageIcon, LayoutGridIcon, ListIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import {
    DataPagination,
    paginateItems,
} from '@/components/waqaf/data-pagination';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import {
    FOUNDATION_IDENTITY,
    MOCK_TRANSPARENCY_LEDGER,
} from '@/data/mock-waqaf';
import {
    formatCompactRupiah,
    formatNumberId,
    formatRupiah,
} from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { AkadType, TransparencyPageProps } from '@/types/waqaf';

const MONTHLY_SERIES = [
    { month: 'Jan', wakafMillions: 12, infaqMillions: 3, heightPct: 20 },
    { month: 'Feb', wakafMillions: 18, infaqMillions: 4, heightPct: 28 },
    { month: 'Mar', wakafMillions: 28, infaqMillions: 7, heightPct: 45 },
    { month: 'Apr', wakafMillions: 42, infaqMillions: 13, heightPct: 62 },
    { month: 'Mei', wakafMillions: 65, infaqMillions: 20, heightPct: 85 },
    { month: 'Jun', wakafMillions: 85, infaqMillions: 25, heightPct: 95 },
] as const;

type DisbursementViewMode = 'list' | 'grid';

export default function TransparencyPage({
    ledger = MOCK_TRANSPARENCY_LEDGER,
}: TransparencyPageProps) {
    const shouldReduceMotion = useReducedMotion();
    const [filterAkad, setFilterAkad] = useState<'semua' | AkadType>('semua');
    const [viewMode, setViewMode] = useState<DisbursementViewMode>('list');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [activeMonthIdx, setActiveMonthIdx] = useState<number>(5);
    const [activeProof, setActiveProof] = useState<{
        url: string;
        caption: string;
        title: string;
    } | null>(null);

    const filteredDisbursements =
        filterAkad === 'semua'
            ? ledger.disbursements
            : ledger.disbursements.filter(
                  (item) => item.akadType === filterAkad,
              );

    const visibleDisbursements = paginateItems(
        filteredDisbursements,
        currentPage,
        pageSize,
    );

    const activeMonth = MONTHLY_SERIES[activeMonthIdx] ?? MONTHLY_SERIES[5];

    return (
        <>
            <Head title="Laporan Pengelolaan & Penyaluran Dana" />

            <PageHeaderBanner
                title="Laporan Pengelolaan & Penyaluran Dana"
                description={`Pemisahan pembukuan antara pokok dana wakaf (aset pendidikan tetap) dan dana infaq sosial yang disalurkan habis melalui ${FOUNDATION_IDENTITY.upzName}.`}
            >
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                        <dt className="text-xs text-slate-300">
                            Dana Terhimpun
                        </dt>
                        <dd className="font-display mt-1 text-xl font-extrabold text-white tabular-nums sm:text-2xl">
                            {formatCompactRupiah(ledger.totalCollected)}
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                        <dt className="text-xs text-slate-300">
                            Telah Disalurkan
                        </dt>
                        <dd className="font-display mt-1 text-xl font-extrabold text-[#A5D27F] tabular-nums sm:text-2xl">
                            {formatCompactRupiah(ledger.totalDisbursed)}
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                        <dt className="text-xs text-slate-300">
                            Saldo Dikelola
                        </dt>
                        <dd className="font-display mt-1 text-xl font-extrabold text-white tabular-nums sm:text-2xl">
                            {formatCompactRupiah(ledger.managedBalance)}
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                        <dt className="text-xs text-slate-300">
                            Partisipasi Wakif
                        </dt>
                        <dd className="font-display mt-1 text-xl font-extrabold text-white tabular-nums sm:text-2xl">
                            {formatNumberId(ledger.totalWakifCount)}
                        </dd>
                    </div>
                </dl>
            </PageHeaderBanner>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Interactive Chart + Allocation Grid */}
                <MotionReveal>
                    <section
                        aria-labelledby="heading-grafik-bulanan"
                        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
                    >
                        <div className="rounded-[24px] border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2
                                        id="heading-grafik-bulanan"
                                        className="font-display text-lg font-bold text-[#10325E] sm:text-xl"
                                    >
                                        Grafik Penghimpunan Wakaf & Infaq per
                                        Bulan
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Klik batang bulan untuk melihat rincian
                                        pos Wakaf vs Infaq
                                    </p>
                                </div>
                                <div className="rounded-xl border border-[#3D7C20]/25 bg-[#F2F9EC] px-3.5 py-2 text-right">
                                    <p className="text-[11px] font-semibold text-[#286119]">
                                        Bulan {activeMonth.month} 2026
                                    </p>
                                    <p className="font-display text-sm font-bold text-[#10325E] tabular-nums">
                                        Wakaf Rp {activeMonth.wakafMillions} Jt
                                        · Infaq Rp {activeMonth.infaqMillions}{' '}
                                        Jt
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 grid h-52 grid-cols-6 items-end gap-3 border-b border-slate-200 sm:gap-5">
                                {MONTHLY_SERIES.map((item, idx) => {
                                    const selected = idx === activeMonthIdx;

                                    return (
                                        <button
                                            key={item.month}
                                            type="button"
                                            onClick={() =>
                                                setActiveMonthIdx(idx)
                                            }
                                            onMouseEnter={() =>
                                                setActiveMonthIdx(idx)
                                            }
                                            className="group flex h-full cursor-pointer flex-col justify-end focus-visible:outline-hidden"
                                        >
                                            <span className="mb-1.5 text-center text-[11px] font-bold text-[#10325E] tabular-nums">
                                                {item.wakafMillions +
                                                    item.infaqMillions}
                                                jt
                                            </span>
                                            <motion.div
                                                initial={
                                                    shouldReduceMotion
                                                        ? false
                                                        : { height: 0 }
                                                }
                                                animate={{
                                                    height: `${item.heightPct}%`,
                                                }}
                                                transition={{
                                                    duration: 0.6,
                                                    delay: idx * 0.05,
                                                    ease: [0.22, 1, 0.36, 1],
                                                }}
                                                className={cn(
                                                    'w-full rounded-t-xl transition-colors',
                                                    selected
                                                        ? 'bg-[#3D7C20]'
                                                        : 'bg-slate-200 group-hover:bg-[#3D7C20]/65',
                                                )}
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-2.5 grid grid-cols-6 gap-3 text-center text-xs font-semibold text-slate-500 sm:gap-5">
                                {MONTHLY_SERIES.map((item, idx) => (
                                    <span
                                        key={item.month}
                                        className={cn(
                                            idx === activeMonthIdx &&
                                                'font-bold text-[#286119]',
                                        )}
                                    >
                                        {item.month}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-[24px] border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
                            <div>
                                <h2 className="font-display text-lg font-bold text-[#10325E] sm:text-xl">
                                    Pemisahan Pos Dana Syariah
                                </h2>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                    Pokok dana wakaf tidak pernah digabungkan
                                    dengan dana infaq operasional.
                                </p>

                                <div className="mt-6 space-y-5">
                                    {ledger.fundsComparison.map((fund) => {
                                        const disbursedPct = Math.round(
                                            (fund.disbursedAmount /
                                                Math.max(
                                                    1,
                                                    fund.collectedAmount,
                                                )) *
                                                100,
                                        );

                                        return (
                                            <div
                                                key={fund.fundType}
                                                className="group rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-display text-sm font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                                        {fund.label}
                                                    </span>
                                                    <span className="rounded-md bg-[#F2F9EC] px-2 py-0.5 text-xs font-bold text-[#286119] tabular-nums transition-colors group-hover:bg-white">
                                                        {disbursedPct}%
                                                        terealisasi
                                                    </span>
                                                </div>

                                                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200 transition-colors group-hover:bg-white">
                                                    <motion.div
                                                        initial={
                                                            shouldReduceMotion
                                                                ? false
                                                                : { width: 0 }
                                                        }
                                                        animate={{
                                                            width: `${disbursedPct}%`,
                                                        }}
                                                        transition={{
                                                            duration: 0.7,
                                                        }}
                                                        className="h-full rounded-full bg-[#3D7C20] transition-colors group-hover:bg-[#286119]"
                                                    />
                                                </div>

                                                <div className="mt-3 flex justify-between text-xs">
                                                    <span className="text-slate-500">
                                                        Terhimpun:{' '}
                                                        <strong className="text-[#10325E] tabular-nums">
                                                            {formatCompactRupiah(
                                                                fund.collectedAmount,
                                                            )}
                                                        </strong>
                                                    </span>
                                                    <span className="text-slate-500">
                                                        Disalurkan:{' '}
                                                        <strong className="text-[#3D7C20] tabular-nums">
                                                            {formatCompactRupiah(
                                                                fund.disbursedAmount,
                                                            )}
                                                        </strong>
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>
                </MotionReveal>

                {/* Disbursement History with List & 4-Col Grid Toggle */}
                <section
                    aria-labelledby="heading-riwayat-penyaluran"
                    className="mt-12"
                >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                        <div>
                            <h2
                                id="heading-riwayat-penyaluran"
                                className="font-display text-xl font-bold text-[#10325E] sm:text-2xl"
                            >
                                Riwayat Realisasi & Penyaluran per Unit Penerima
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Bukti pencairan dana pembangunan sarana Islamic
                                Green School dan beasiswa siswa.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {/* Akad Filter */}
                            <div
                                role="group"
                                aria-label="Filter riwayat penyaluran"
                                className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
                            >
                                {(
                                    [
                                        { value: 'semua', label: 'Semua' },
                                        { value: 'wakaf', label: 'Pos Wakaf' },
                                        { value: 'infaq', label: 'Pos Infaq' },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        onClick={() => setFilterAkad(tab.value)}
                                        className={cn(
                                            'cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                            filterAkad === tab.value
                                                ? 'bg-[#3D7C20] text-white'
                                                : 'text-slate-600 hover:text-[#10325E]',
                                        )}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* View Mode Toggle: List vs Grid */}
                            <div
                                role="group"
                                aria-label="Mode tampilan riwayat penyaluran"
                                className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
                            >
                                <button
                                    type="button"
                                    aria-pressed={viewMode === 'list'}
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                        viewMode === 'list'
                                            ? 'bg-[#10325E] text-white'
                                            : 'text-slate-600 hover:text-[#10325E]',
                                    )}
                                >
                                    <ListIcon className="size-3.5" />
                                    <span>List</span>
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={viewMode === 'grid'}
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                        viewMode === 'grid'
                                            ? 'bg-[#10325E] text-white'
                                            : 'text-slate-600 hover:text-[#10325E]',
                                    )}
                                >
                                    <LayoutGridIcon className="size-3.5" />
                                    <span>Grid</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {visibleDisbursements.length === 0 ? (
                            <motion.div
                                key={`empty-${filterAkad}`}
                                initial={
                                    shouldReduceMotion ? false : { opacity: 0 }
                                }
                                animate={{ opacity: 1 }}
                                exit={
                                    shouldReduceMotion
                                        ? undefined
                                        : { opacity: 0 }
                                }
                                className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"
                            >
                                <p className="font-display text-base font-bold text-[#10325E]">
                                    Belum ada catatan penyaluran dana yang
                                    dipublikasikan
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Setiap realisasi penyaluran dana wakaf dan
                                    infaq akan dicatat lengkap secara transparan
                                    beserta nomor BAST/LPJ dan foto dokumentasi
                                    fisik lapangan.
                                </p>
                            </motion.div>
                        ) : viewMode === 'list' ? (
                            <motion.div
                                key={`list-${filterAkad}`}
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : { opacity: 0, y: 10 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                    shouldReduceMotion
                                        ? undefined
                                        : { opacity: 0, y: -10 }
                                }
                                transition={{ duration: 0.25 }}
                                className="mt-6 space-y-3"
                            >
                                {visibleDisbursements.map((item) => {
                                    const listImages = item.proofImages.slice(
                                        0,
                                        4,
                                    );

                                    return (
                                        <article
                                            key={item.id}
                                            className="group/card rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                                        >
                                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                                                <div className="max-w-2xl">
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                        <span className="font-semibold text-[#10325E]">
                                                            {item.dateLabel}
                                                        </span>
                                                        <span aria-hidden="true">
                                                            ·
                                                        </span>
                                                        <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 font-semibold text-[#286119] transition-colors group-hover/card:bg-white">
                                                            {item.akadType ===
                                                            'wakaf'
                                                                ? 'Realisasi Wakaf'
                                                                : 'Penyaluran Infaq'}
                                                        </span>
                                                        <span aria-hidden="true">
                                                            ·
                                                        </span>
                                                        <span className="tabular-nums">
                                                            Dokumen:{' '}
                                                            {item.documentCode}
                                                        </span>
                                                    </div>

                                                    <h3 className="font-display mt-2 text-base font-bold text-[#10325E] transition-colors group-hover/card:text-[#286119]">
                                                        {item.programTitle}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                                                        {item.usageNote}
                                                    </p>
                                                </div>

                                                <div className="shrink-0 md:text-right">
                                                    <p className="text-xs text-slate-500">
                                                        Nilai Penyaluran
                                                    </p>
                                                    <p className="font-display mt-0.5 text-lg font-bold text-[#286119] tabular-nums">
                                                        {formatRupiah(
                                                            item.amount,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            {listImages.length > 0 && (
                                                <div className="mt-4 border-t border-slate-100 pt-4 transition-colors group-hover/card:border-[#4F9A2A]/20">
                                                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                                                        <ImageIcon className="size-3.5 text-[#3D7C20]" />
                                                        <span>
                                                            Dokumentasi dan
                                                            bukti penyaluran
                                                            (maks. 4
                                                            ditampilkan)
                                                        </span>
                                                    </p>
                                                    <ul className="mt-2 flex flex-wrap gap-2">
                                                        {listImages.map(
                                                            (proof) => (
                                                                <li
                                                                    key={
                                                                        proof.id
                                                                    }
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setActiveProof(
                                                                                {
                                                                                    url: proof.url,
                                                                                    caption:
                                                                                        proof.caption,
                                                                                    title: item.programTitle,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="group flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 text-left transition hover:border-[#286119] hover:bg-[#F2F9EC]"
                                                                    >
                                                                        <img
                                                                            src={
                                                                                proof.url
                                                                            }
                                                                            alt={
                                                                                proof.caption
                                                                            }
                                                                            loading="lazy"
                                                                            className="size-12 shrink-0 rounded-lg object-cover"
                                                                        />
                                                                        <span className="max-w-[150px] truncate text-xs text-slate-700">
                                                                            {
                                                                                proof.caption
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        </article>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            <motion.div
                                key={`grid-${filterAkad}`}
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : { opacity: 0, y: 10 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                exit={
                                    shouldReduceMotion
                                        ? undefined
                                        : { opacity: 0, y: -10 }
                                }
                                transition={{ duration: 0.25 }}
                                className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                            >
                                {visibleDisbursements.map((item) => {
                                    const gridImages = item.proofImages.slice(
                                        0,
                                        3,
                                    );

                                    return (
                                        <article
                                            key={item.id}
                                            className="group/card flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                                                    <span className="font-semibold text-[#10325E]">
                                                        {item.dateLabel}
                                                    </span>
                                                    <span className="rounded-md bg-[#F2F9EC] px-2 py-0.5 font-semibold text-[#286119] transition-colors group-hover/card:bg-white">
                                                        {item.akadType ===
                                                        'wakaf'
                                                            ? 'Wakaf'
                                                            : 'Infaq'}
                                                    </span>
                                                </div>

                                                <h3 className="font-display mt-2 line-clamp-2 text-sm font-bold text-[#10325E] transition-colors group-hover/card:text-[#286119]">
                                                    {item.programTitle}
                                                </h3>

                                                <p className="font-display mt-2 text-base font-bold text-[#286119] tabular-nums">
                                                    {formatRupiah(item.amount)}
                                                </p>

                                                <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                                                    {item.usageNote}
                                                </p>
                                            </div>

                                            {gridImages.length > 0 && (
                                                <div className="mt-4 border-t border-slate-100 pt-3 transition-colors group-hover/card:border-[#4F9A2A]/20">
                                                    <p className="mb-1.5 text-xs font-semibold text-slate-500">
                                                        Bukti (
                                                        {gridImages.length}):
                                                    </p>
                                                    <ul className="grid grid-cols-3 gap-1.5">
                                                        {gridImages.map(
                                                            (proof) => (
                                                                <li
                                                                    key={
                                                                        proof.id
                                                                    }
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setActiveProof(
                                                                                {
                                                                                    url: proof.url,
                                                                                    caption:
                                                                                        proof.caption,
                                                                                    title: item.programTitle,
                                                                                },
                                                                            )
                                                                        }
                                                                        title={
                                                                            proof.caption
                                                                        }
                                                                        className="group block w-full cursor-pointer overflow-hidden rounded-lg border border-slate-200 transition-colors group-hover/card:border-white/20 focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden"
                                                                    >
                                                                        <img
                                                                            src={
                                                                                proof.url
                                                                            }
                                                                            alt={
                                                                                proof.caption
                                                                            }
                                                                            loading="lazy"
                                                                            className="h-14 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                                                        />
                                                                    </button>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        </article>
                                    );
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <DataPagination
                        currentPage={currentPage}
                        totalItems={filteredDisbursements.length}
                        pageSize={pageSize}
                        pageSizeOptions={[8, 16, 32]}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                        itemLabel="penyaluran"
                    />

                    <Dialog
                        open={activeProof !== null}
                        onOpenChange={(open) => {
                            if (!open) {
                                setActiveProof(null);
                            }
                        }}
                    >
                        <DialogContent className="waqaf-public max-w-3xl bg-white p-4 sm:p-6">
                            <DialogHeader>
                                <DialogTitle className="font-display text-base text-[#10325E]">
                                    {activeProof?.caption}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500">
                                    {activeProof?.title}
                                </DialogDescription>
                            </DialogHeader>
                            {activeProof && (
                                <img
                                    src={activeProof.url}
                                    alt={activeProof.caption}
                                    className="w-full rounded-xl border border-slate-200"
                                />
                            )}
                        </DialogContent>
                    </Dialog>
                </section>

                <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-display text-lg font-bold text-[#10325E]">
                            Ingin berpartisipasi pada program yang sedang
                            berjalan?
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                            Pilih program wakaf sarana pendidikan atau infaq
                            beasiswa sesuai niat Anda.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/program"
                            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#3D7C20] px-5 text-xs font-semibold text-white hover:bg-[#286119]"
                        >
                            Lihat Katalog Program
                        </Link>
                        <Link
                            href="/cek-donasi"
                            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#10325E] hover:border-slate-300"
                        >
                            Cek Bukti Setoran
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

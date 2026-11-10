import { Head, Link, usePage } from '@inertiajs/react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { AnimatedProgramGrid } from '@/components/waqaf/animated-program-grid';
import { DonationModal } from '@/components/waqaf/donation-modal';
import { findProgramBySlug, MOCK_PROGRAM_SUMMARIES } from '@/data/mock-waqaf';
import { useClipboard } from '@/hooks/use-clipboard';
import {
    calculateProgressPercent,
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { ProgramShowPageProps } from '@/types/waqaf';

type DetailTab = 'rincian' | 'kabar' | 'wakif';

function extractSlugFromUrl(url: string): string {
    const pathname = url.split('?')[0] ?? '';
    const segments = pathname.split('/').filter(Boolean);

    return decodeURIComponent(segments[segments.length - 1] ?? '');
}

export default function ProgramShowPage({
    program: propProgram,
    relatedPrograms: propRelated,
}: ProgramShowPageProps) {
    const { url } = usePage();
    const resolvedProgram = useMemo(() => {
        if (propProgram) {
            return propProgram;
        }

        const slug = extractSlugFromUrl(url);

        return findProgramBySlug(slug);
    }, [propProgram, url]);

    const relatedPrograms = useMemo(() => {
        if (propRelated) {
            return propRelated;
        }

        if (!resolvedProgram) {
            return MOCK_PROGRAM_SUMMARIES.slice(0, 3);
        }

        return MOCK_PROGRAM_SUMMARIES.filter(
            (item) => item.slug !== resolvedProgram.slug,
        ).slice(0, 3);
    }, [propRelated, resolvedProgram]);

    const [activeTab, setActiveTab] = useState<DetailTab>('rincian');
    const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
        () =>
            resolvedProgram?.packages[1]?.id ??
            resolvedProgram?.packages[0]?.id ??
            null,
    );
    const [customAmountInput, setCustomAmountInput] = useState<string>('');
    const [copiedText, copy] = useClipboard();
    const [donationModalOpen, setDonationModalOpen] = useState<boolean>(false);

    if (!resolvedProgram) {
        return (
            <>
                <Head title="Program Tidak Ditemukan" />
                <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
                    <h1 className="font-display text-2xl font-bold text-[var(--waqaf-ink)]">
                        Program wakaf atau infaq tidak ditemukan
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--waqaf-ink-muted)]">
                        Tautan program yang Anda buka tidak tersedia atau telah
                        berpindah. Silakan pilih program aktif dari katalog
                        Badan Wakaf Al-Fikri.
                    </p>
                    <div className="mt-6 flex justify-center gap-3">
                        <Link
                            href="/program"
                            className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--waqaf-accent-hover)]"
                        >
                            Kembali ke Katalog Program
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    const selectedPackage = resolvedProgram.packages.find(
        (pkg) => pkg.id === selectedPackageId,
    );

    const effectiveAmount = selectedPackage
        ? selectedPackage.amount
        : Math.max(
              resolvedProgram.minAmount,
              parseDigitsToNumber(customAmountInput) ||
                  resolvedProgram.minAmount,
          );

    const progressPercent = calculateProgressPercent(
        resolvedProgram.collectedAmount,
        resolvedProgram.targetAmount,
    );

    const primaryActionLabel =
        resolvedProgram.akadType === 'wakaf'
            ? 'Wakaf Sekarang'
            : 'Infaq Sekarang';

    const handleShareCopy = async () => {
        const shareUrl =
            typeof window !== 'undefined'
                ? window.location.href
                : `https://alfikririau.sch.id/program/${resolvedProgram.slug}`;
        await copy(shareUrl);
    };

    return (
        <>
            <Head title={resolvedProgram.title} />

            <div className="mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 lg:px-8 lg:pb-16">
                <nav
                    aria-label="Breadcrumb"
                    className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs whitespace-nowrap text-slate-500"
                >
                    <Link
                        href="/"
                        className="shrink-0 font-medium hover:text-[#10325E] hover:underline"
                    >
                        Beranda
                    </Link>
                    <span aria-hidden="true" className="shrink-0">
                        /
                    </span>
                    <Link
                        href="/program"
                        className="shrink-0 font-medium hover:text-[#10325E] hover:underline"
                    >
                        Program
                    </Link>
                    <span aria-hidden="true" className="shrink-0">
                        /
                    </span>
                    <span className="truncate font-semibold text-[#10325E]">
                        {resolvedProgram.title}
                    </span>
                </nav>

                <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <div className="overflow-hidden rounded-xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)]">
                            <img
                                src={resolvedProgram.imageUrl}
                                alt={resolvedProgram.imageAlt}
                                className="aspect-[16/10] w-full object-cover"
                            />
                        </div>

                        <div className="mt-6">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium sm:gap-2 sm:text-xs">
                                <span className="rounded-md bg-[#F2F9EC] px-2.5 py-1 font-bold text-[#286119]">
                                    {resolvedProgram.akadType === 'wakaf'
                                        ? 'Akad Wakaf'
                                        : 'Akad Infaq'}
                                </span>
                                <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-[#10325E]">
                                    {resolvedProgram.categoryName}
                                </span>
                                <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-600">
                                    {resolvedProgram.beneficiaryUnit}
                                </span>
                            </div>

                            <h1 className="font-display mt-3 text-2xl leading-snug font-bold text-[var(--waqaf-ink)] sm:text-3xl">
                                {resolvedProgram.title}
                            </h1>

                            <p className="mt-3 text-base leading-relaxed text-[var(--waqaf-ink-muted)]">
                                {resolvedProgram.summary}
                            </p>
                        </div>

                        <div
                            role="tablist"
                            aria-label="Informasi detail program"
                            className="mt-8 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 sm:flex sm:gap-6 sm:rounded-none sm:border-x-0 sm:border-t-0 sm:border-b sm:border-slate-200 sm:bg-transparent sm:p-0"
                        >
                            {(
                                [
                                    {
                                        id: 'rincian',
                                        label: 'Rincian',
                                        fullLabel: 'Rincian Program',
                                    },
                                    {
                                        id: 'kabar',
                                        label: `Kabar (${resolvedProgram.updates.length})`,
                                        fullLabel: `Kabar Penyaluran (${resolvedProgram.updates.length})`,
                                    },
                                    {
                                        id: 'wakif',
                                        label: `Wakif (${resolvedProgram.recentDonors.length})`,
                                        fullLabel: `Wakif & Doa (${resolvedProgram.recentDonors.length})`,
                                    },
                                ] as const
                            ).map((tab) => {
                                const selected = activeTab === tab.id;

                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={selected}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            'cursor-pointer rounded-lg px-2 py-2.5 text-center text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden sm:rounded-none sm:border-b-2 sm:px-1 sm:py-3 sm:text-sm',
                                            selected
                                                ? 'bg-[#0B2216] text-white sm:border-[#286119] sm:bg-transparent sm:text-[#286119]'
                                                : 'text-slate-600 hover:text-[#10325E] sm:border-transparent',
                                        )}
                                    >
                                        <span className="sm:hidden">
                                            {tab.label}
                                        </span>
                                        <span className="hidden sm:inline">
                                            {tab.fullLabel}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-6">
                            {activeTab === 'rincian' && (
                                <MotionReveal className="space-y-6">
                                    <div className="space-y-4 text-sm leading-relaxed text-[var(--waqaf-ink)] sm:text-base">
                                        {resolvedProgram.storyParagraphs.map(
                                            (paragraph, idx) => (
                                                <p key={idx}>{paragraph}</p>
                                            ),
                                        )}
                                    </div>

                                    <div className="border-t border-[var(--waqaf-border)] pt-6">
                                        <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                            Rencana Alokasi Penggunaan Dana
                                        </h2>
                                        <div className="mt-4 divide-y divide-[var(--waqaf-border)] border-y border-[var(--waqaf-border)]">
                                            {resolvedProgram.usageBreakdown.map(
                                                (item) => (
                                                    <div
                                                        key={item.label}
                                                        className="flex items-center justify-between gap-4 py-3 text-sm"
                                                    >
                                                        <span className="text-[var(--waqaf-ink)]">
                                                            {item.label}
                                                        </span>
                                                        <span className="shrink-0 font-semibold text-[var(--waqaf-ink)] tabular-nums">
                                                            {item.percentage}%
                                                            {item.amount !==
                                                                null &&
                                                                ` (${formatRupiah(item.amount)})`}
                                                        </span>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-4 text-xs leading-relaxed text-[var(--waqaf-ink-muted)]">
                                        <strong className="font-semibold text-[var(--waqaf-ink)]">
                                            Keterangan Kepatuhan Syariah &
                                            Legalitas:{' '}
                                        </strong>
                                        {resolvedProgram.legalNote}
                                    </div>
                                </MotionReveal>
                            )}

                            {activeTab === 'kabar' && (
                                <MotionReveal>
                                    {resolvedProgram.updates.length === 0 ? (
                                        <div className="rounded-xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-8 text-center">
                                            <p className="font-display text-sm font-semibold text-[var(--waqaf-ink)]">
                                                Belum ada kabar penyaluran baru
                                            </p>
                                            <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)]">
                                                Dokumentasi perkembangan
                                                penyaluran program ini akan
                                                diperbarui secara berkala oleh
                                                tim lapangan Badan Wakaf
                                                Al-Fikri.
                                            </p>
                                        </div>
                                    ) : (
                                        <ol className="divide-y divide-[var(--waqaf-border)] border-y border-[var(--waqaf-border)]">
                                            {resolvedProgram.updates.map(
                                                (update) => (
                                                    <li
                                                        key={update.id}
                                                        className="py-5"
                                                    >
                                                        <p className="text-xs font-medium text-[var(--waqaf-ink-muted)]">
                                                            {update.publishedAt}
                                                        </p>
                                                        <h3 className="font-display mt-1 text-base font-bold text-[var(--waqaf-ink)]">
                                                            {update.title}
                                                        </h3>
                                                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--waqaf-ink-muted)]">
                                                            {update.summary}
                                                        </p>
                                                    </li>
                                                ),
                                            )}
                                        </ol>
                                    )}
                                </MotionReveal>
                            )}

                            {activeTab === 'wakif' && (
                                <MotionReveal>
                                    <p className="text-xs text-[var(--waqaf-ink-muted)]">
                                        Demi pelindungan data pribadi (UU PDP),
                                        kontak wakif tidak ditampilkan ke
                                        publik.
                                    </p>
                                    <ul className="mt-4 divide-y divide-[var(--waqaf-border)] border-y border-[var(--waqaf-border)]">
                                        {resolvedProgram.recentDonors.map(
                                            (donor) => (
                                                <li
                                                    key={donor.id}
                                                    className="py-4"
                                                >
                                                    <div className="flex items-baseline justify-between gap-2">
                                                        <p className="font-display text-sm font-bold text-[var(--waqaf-ink)]">
                                                            {donor.displayName}
                                                        </p>
                                                        <span className="text-xs text-[var(--waqaf-ink-muted)]">
                                                            {
                                                                donor.createdAtHuman
                                                            }
                                                        </span>
                                                    </div>
                                                    {donor.amount !== null && (
                                                        <p className="mt-0.5 text-xs font-semibold text-[var(--waqaf-accent)] tabular-nums">
                                                            {formatRupiah(
                                                                donor.amount,
                                                            )}
                                                        </p>
                                                    )}
                                                    {donor.prayer && (
                                                        <p className="mt-2 text-sm text-[var(--waqaf-ink-muted)]">
                                                            "{donor.prayer}"
                                                        </p>
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </MotionReveal>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="sticky top-24 rounded-xl border border-[var(--waqaf-border)] bg-white p-6">
                            <div>
                                <p className="text-xs font-medium text-[var(--waqaf-ink-muted)]">
                                    Dana Terhimpun
                                </p>
                                <p className="font-display mt-1 text-2xl font-bold text-[var(--waqaf-ink)] tabular-nums">
                                    {formatRupiah(
                                        resolvedProgram.collectedAmount,
                                    )}
                                </p>
                                <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] tabular-nums">
                                    {resolvedProgram.targetAmount
                                        ? `dari kebutuhan ${formatRupiah(resolvedProgram.targetAmount)} (${progressPercent}%)`
                                        : 'Penghimpunan terbuka berkelanjutan'}
                                </p>
                            </div>

                            <div
                                className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--waqaf-tag-bg)]"
                                role="progressbar"
                                aria-valuenow={progressPercent}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label="Progres penghimpunan dana"
                            >
                                <div
                                    className="h-full rounded-full bg-[var(--waqaf-accent)]"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>

                            <div className="mt-3 flex items-center justify-between text-xs text-[var(--waqaf-ink-muted)]">
                                <span className="tabular-nums">
                                    {formatNumberId(resolvedProgram.donorCount)}{' '}
                                    wakif berpartisipasi
                                </span>
                                <span className="tabular-nums">
                                    {resolvedProgram.daysRemaining !== null
                                        ? `${formatNumberId(resolvedProgram.daysRemaining)} hari tersisa`
                                        : 'Tanpa batas waktu'}
                                </span>
                            </div>

                            <div className="mt-6 border-t border-[var(--waqaf-border)] pt-5">
                                <p className="font-display text-sm font-bold text-[var(--waqaf-ink)]">
                                    Pilih Paket atau Nominal
                                </p>

                                <div className="mt-3 space-y-2.5">
                                    {resolvedProgram.packages.map((pkg) => {
                                        const isSelected =
                                            selectedPackageId === pkg.id;

                                        return (
                                            <button
                                                key={pkg.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedPackageId(
                                                        pkg.id,
                                                    );
                                                    setCustomAmountInput('');
                                                }}
                                                className={cn(
                                                    'flex w-full cursor-pointer flex-col rounded-lg border p-3.5 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--waqaf-accent)] focus-visible:outline-hidden',
                                                    isSelected
                                                        ? 'border-[var(--waqaf-accent)] bg-[var(--waqaf-accent-soft)]'
                                                        : 'border-[var(--waqaf-border-strong)] bg-white hover:border-[var(--waqaf-ink)]',
                                                )}
                                            >
                                                <div className="flex w-full items-baseline justify-between gap-2">
                                                    <span className="text-sm font-semibold text-[var(--waqaf-ink)]">
                                                        {pkg.label}
                                                    </span>
                                                    <span className="font-display shrink-0 text-sm font-bold text-[var(--waqaf-accent)] tabular-nums">
                                                        {formatRupiah(
                                                            pkg.amount,
                                                        )}
                                                    </span>
                                                </div>
                                                {pkg.description && (
                                                    <span className="mt-1 text-xs text-[var(--waqaf-ink-muted)]">
                                                        {pkg.description}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {resolvedProgram.allowCustomAmount && (
                                    <div className="mt-4">
                                        <label
                                            htmlFor="nominal-bebas-detail"
                                            className="block text-xs font-medium text-[var(--waqaf-ink-muted)]"
                                        >
                                            Atau masukkan nominal bebas (min.{' '}
                                            {formatRupiah(
                                                resolvedProgram.minAmount,
                                            )}
                                            )
                                        </label>
                                        <div className="relative mt-1.5">
                                            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-[var(--waqaf-ink-muted)]">
                                                Rp
                                            </span>
                                            <input
                                                id="nominal-bebas-detail"
                                                type="text"
                                                inputMode="numeric"
                                                value={
                                                    customAmountInput
                                                        ? formatNumberId(
                                                              parseDigitsToNumber(
                                                                  customAmountInput,
                                                              ),
                                                          )
                                                        : ''
                                                }
                                                onChange={(event) => {
                                                    const digits =
                                                        parseDigitsToNumber(
                                                            event.target.value,
                                                        );
                                                    setSelectedPackageId(null);
                                                    setCustomAmountInput(
                                                        digits > 0
                                                            ? String(digits)
                                                            : '',
                                                    );
                                                }}
                                                placeholder={formatNumberId(
                                                    resolvedProgram.minAmount,
                                                )}
                                                className="h-11 w-full rounded-lg border border-[var(--waqaf-border-strong)] bg-white pr-4 pl-10 text-sm font-semibold text-[var(--waqaf-ink)] tabular-nums focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="mt-6 space-y-2.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDonationModalOpen(true)
                                        }
                                        className="flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--waqaf-accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--waqaf-accent)] focus-visible:ring-offset-2 focus-visible:outline-hidden"
                                    >
                                        {primaryActionLabel} (
                                        {formatRupiah(effectiveAmount)})
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleShareCopy}
                                        className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--waqaf-ink)] transition-colors hover:border-[var(--waqaf-ink)] focus-visible:ring-2 focus-visible:ring-[var(--waqaf-accent)] focus-visible:outline-hidden"
                                    >
                                        {copiedText ? (
                                            <>
                                                <CheckIcon className="size-4 text-[var(--waqaf-accent)]" />
                                                <span>
                                                    Tautan program berhasil
                                                    disalin
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <CopyIcon className="size-4 text-[var(--waqaf-ink-muted)]" />
                                                <span>
                                                    Salin tautan program
                                                </span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {relatedPrograms.length > 0 && (
                    <section
                        aria-labelledby="heading-program-lainnya"
                        className="mt-16 border-t border-[var(--waqaf-border)] pt-12"
                    >
                        <h2
                            id="heading-program-lainnya"
                            className="font-display text-xl font-bold text-[var(--waqaf-ink)]"
                        >
                            Program Wakaf & Infaq Lainnya
                        </h2>
                        <div className="mt-6">
                            <AnimatedProgramGrid programs={relatedPrograms} />
                        </div>
                    </section>
                )}
            </div>

            <div className="no-print fixed inset-x-0 bottom-16 z-30 border-t border-[var(--waqaf-border-strong)] bg-white/95 p-3 backdrop-blur-md md:bottom-0 lg:hidden">
                <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
                    <div>
                        <p className="text-xs text-[var(--waqaf-ink-muted)]">
                            Nominal dipilih
                        </p>
                        <p className="font-display text-base font-bold text-[var(--waqaf-ink)] tabular-nums">
                            {formatRupiah(effectiveAmount)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDonationModalOpen(true)}
                        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-5 text-sm font-semibold text-white"
                    >
                        {primaryActionLabel}
                    </button>
                </div>
            </div>

            <DonationModal
                open={donationModalOpen}
                onOpenChange={setDonationModalOpen}
                program={resolvedProgram}
                initialAmount={effectiveAmount}
                selectedPackageLabel={selectedPackage?.label}
            />
        </>
    );
}

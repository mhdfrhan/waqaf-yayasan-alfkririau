import { Head, Link, usePage } from '@inertiajs/react';
import {
    AwardIcon,
    ClockIcon,
    ExternalLinkIcon,
    LogInIcon,
    PlusCircleIcon,
    SearchCheckIcon,
    UserPlusIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { formatRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type {
    ActivityPageProps,
    DonationStatus,
    PublicDonationReceipt,
} from '@/types/waqaf';

interface SharedAuthProps {
    auth?: {
        user?: {
            name?: string;
            email?: string;
        } | null;
    };
    [key: string]: unknown;
}

const STATUS_LABELS: Record<DonationStatus, string> = {
    pending: 'Menunggu Pembayaran',
    paid: 'Lunas Terverifikasi',
    expired: 'Kedaluwarsa',
    failed: 'Gagal',
};

function mergeReceipts(
    serverReceipts?: PublicDonationReceipt[],
): PublicDonationReceipt[] {
    return serverReceipts ?? [];
}

export default function ActivityPage({
    receipts: serverReceipts,
}: ActivityPageProps) {
    const { props } = usePage<SharedAuthProps>();
    const user = props.auth?.user ?? null;

    const [receipts, setReceipts] = useState<PublicDonationReceipt[]>(() =>
        mergeReceipts(serverReceipts),
    );
    const [statusFilter, setStatusFilter] = useState<'semua' | DonationStatus>(
        'semua',
    );

    useEffect(() => {
        setReceipts(mergeReceipts(serverReceipts));
    }, [serverReceipts]);
    const filteredReceipts = useMemo(() => {
        if (statusFilter === 'semua') {
            return receipts;
        }

        return receipts.filter((item) => item.status === statusFilter);
    }, [receipts, statusFilter]);

    const summaryMetrics = useMemo(() => {
        const paidReceipts = receipts.filter((item) => item.status === 'paid');
        const totalPaidWakaf = paidReceipts
            .filter((item) => item.akadType === 'wakaf')
            .reduce((acc, item) => acc + item.baseAmount, 0);
        const totalPaidInfaq = paidReceipts
            .filter((item) => item.akadType === 'infaq')
            .reduce((acc, item) => acc + item.baseAmount, 0);
        const certificatesCount = paidReceipts.filter(
            (item) => item.akadType === 'wakaf',
        ).length;

        return {
            totalCount: receipts.length,
            totalPaidWakaf,
            totalPaidInfaq,
            certificatesCount,
        };
    }, [receipts]);

    return (
        <>
            <Head title="Aktivitas & Riwayat Wakaf / Infaq Saya" />

            <PageHeaderBanner
                title="Aktivitas & Riwayat Wakaf / Infaq"
                description="Pantau status tagihan pembayaran, cetak bukti setoran, dan unduh Sertifikat Apresiasi Wakaf Anda."
                maxWidthClassName="max-w-5xl"
            >
                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href="/cek-donasi"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                    >
                        <SearchCheckIcon className="size-4 text-[#A5D27F]" />
                        <span>Cari Nomor Invoice</span>
                    </Link>
                    <Link
                        href="/program"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4F9A2A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#3D7C20]"
                    >
                        <PlusCircleIcon className="size-4" />
                        <span>Wakaf / Infaq Baru</span>
                    </Link>
                </div>
            </PageHeaderBanner>

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                {/* Account Synchronization Banner */}
                <MotionReveal delay={0.05}>
                    <div className="mt-6 rounded-2xl border border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-5 sm:p-6">
                        {user ? (
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <p className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                        Terhubung sebagai {user.name} (
                                        {user.email})
                                    </p>
                                    <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        Riwayat transaksi wakaf dan infaq Anda
                                        tersimpan aman pada akun ini.
                                    </p>
                                </div>
                                <Link
                                    href="/dashboard"
                                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--waqaf-ink)] hover:border-[var(--waqaf-ink)]"
                                >
                                    Pengaturan Akun
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                <div className="max-w-2xl">
                                    <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)] sm:text-lg">
                                        Ingin menyimpan seluruh riwayat wakaf &
                                        sertifikat di semua perangkat?
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        Saat ini Anda melihat aktivitas dari
                                        sesi peramban perangkat ini. Masuk atau
                                        buat akun wakif gratis agar portofolio
                                        amal jariyah Anda tersimpan permanen.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Link
                                        href="/login"
                                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--waqaf-accent)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--waqaf-accent-hover)]"
                                    >
                                        <LogInIcon className="size-3.5" />
                                        <span>Masuk Akun</span>
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--waqaf-ink)] transition-colors hover:border-[var(--waqaf-ink)]"
                                    >
                                        <UserPlusIcon className="size-3.5" />
                                        <span>Daftar Akun Baru</span>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </MotionReveal>

                {/* Summary Cards */}
                <MotionReveal delay={0.08}>
                    <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                        <div className="group rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                            <dt className="text-xs text-slate-500">
                                Total Aktivitas
                            </dt>
                            <dd className="font-display mt-1 text-xl font-bold text-[#10325E] tabular-nums group-hover:text-[#286119]">
                                {summaryMetrics.totalCount} transaksi
                            </dd>
                        </div>

                        <div className="group rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                            <dt className="text-xs text-slate-500">
                                Wakaf Terverifikasi
                            </dt>
                            <dd className="font-display mt-1 text-xl font-bold text-[#286119] tabular-nums">
                                {formatRupiah(summaryMetrics.totalPaidWakaf)}
                            </dd>
                        </div>

                        <div className="group rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                            <dt className="text-xs text-slate-500">
                                Infaq Terverifikasi
                            </dt>
                            <dd className="font-display mt-1 text-xl font-bold text-[#10325E] tabular-nums group-hover:text-[#286119]">
                                {formatRupiah(summaryMetrics.totalPaidInfaq)}
                            </dd>
                        </div>

                        <div className="group rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                            <dt className="text-xs text-slate-500">
                                Sertifikat Wakaf
                            </dt>
                            <dd className="font-display mt-1 text-xl font-bold text-[#10325E] tabular-nums group-hover:text-[#286119]">
                                {summaryMetrics.certificatesCount} terbit
                            </dd>
                        </div>
                    </dl>
                </MotionReveal>

                {/* Filter Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--waqaf-border)] pb-4">
                    <div
                        role="tablist"
                        aria-label="Filter status aktivitas donasi"
                        className="flex flex-wrap gap-2"
                    >
                        {(
                            [
                                { id: 'semua', label: 'Semua Status' },
                                { id: 'pending', label: 'Menunggu Bayar' },
                                { id: 'paid', label: 'Lunas & Sertifikat' },
                                { id: 'expired', label: 'Kedaluwarsa' },
                            ] as const
                        ).map((tab) => {
                            const active = statusFilter === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setStatusFilter(tab.id)}
                                    className={cn(
                                        'cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
                                        active
                                            ? 'border-[var(--waqaf-accent)] bg-[var(--waqaf-accent-soft)] text-[var(--waqaf-accent)]'
                                            : 'border-[var(--waqaf-border-strong)] bg-white text-[var(--waqaf-ink-muted)] hover:text-[var(--waqaf-ink)]',
                                    )}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <p className="text-xs text-[var(--waqaf-ink-muted)]">
                        Menampilkan {filteredReceipts.length} catatan
                    </p>
                </div>

                {/* Activity List */}
                <div className="mt-6 space-y-4">
                    {filteredReceipts.length === 0 ? (
                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-10 text-center">
                            <p className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                Belum ada aktivitas pada status ini
                            </p>
                            <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                                Pilih status lain atau mulai tunaikan wakaf dan
                                infaq pada program pilihan Anda.
                            </p>
                            <div className="mt-5 flex justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setStatusFilter('semua')}
                                    className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--waqaf-ink)]"
                                >
                                    Tampilkan Semua
                                </button>
                                <Link
                                    href="/program"
                                    className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--waqaf-accent)] px-4 text-xs font-semibold text-white"
                                >
                                    Pilih Program
                                </Link>
                            </div>
                        </div>
                    ) : (
                        filteredReceipts.map((item) => (
                            <article
                                key={item.publicCode}
                                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5 transition-colors group-hover:border-[#4F9A2A]/20">
                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="font-display font-bold text-[#10325E] tabular-nums">
                                            {item.invoiceNo}
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="text-slate-400"
                                        >
                                            ·
                                        </span>
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-[#10325E] uppercase transition-colors group-hover:bg-white">
                                            {item.akadType}
                                        </span>
                                    </div>

                                    <span
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                            item.status === 'paid'
                                                ? 'bg-[#F2F9EC] text-[#286119] group-hover:bg-white'
                                                : 'bg-slate-100 text-[#10325E] group-hover:bg-white',
                                        )}
                                    >
                                        {item.status === 'paid' ? (
                                            <AwardIcon className="size-3.5" />
                                        ) : (
                                            <ClockIcon className="size-3.5" />
                                        )}
                                        <span>
                                            {STATUS_LABELS[item.status]}
                                        </span>
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div>
                                        <h2 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                            {item.programTitle}
                                        </h2>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Wakif: {item.donorDisplayName}
                                            {item.onBehalfOf
                                                ? ` · Atas nama: ${item.onBehalfOf}`
                                                : ''}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                                        <div className="sm:text-right">
                                            <p className="text-[11px] text-slate-500">
                                                Pokok{' '}
                                                {item.akadType === 'wakaf'
                                                    ? 'Wakaf'
                                                    : 'Infaq'}
                                            </p>
                                            <p className="font-display text-base font-bold text-[#286119] tabular-nums">
                                                {formatRupiah(item.baseAmount)}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/donasi/${item.publicCode}`}
                                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#10325E] transition-colors group-hover:border-[#3D7C20] group-hover:bg-[#3D7C20] group-hover:text-white"
                                        >
                                            <span>
                                                {item.status === 'paid' &&
                                                item.akadType === 'wakaf'
                                                    ? 'Lihat Sertifikat'
                                                    : 'Rincian Tagihan'}
                                            </span>
                                            <ExternalLinkIcon className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}

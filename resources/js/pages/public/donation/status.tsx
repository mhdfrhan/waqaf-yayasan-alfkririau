import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDownIcon,
    CopyIcon,
    DownloadIcon,
    FileSpreadsheetIcon,
    PrinterIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    findPaymentChannelByCode,
    FOUNDATION_IDENTITY,
    PAYMENT_CHANNELS,
} from '@/data/mock-waqaf';
import { useClipboard } from '@/hooks/use-clipboard';
import { formatRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { getMockDonationByCode } from '@/lib/waqaf-storage';
import {
    downloadCertificatePng,
    downloadReceiptPng,
} from '@/lib/certificate-renderer';
import type {
    DonationStatus,
    PaymentChannelOption,
    PublicDonationReceipt,
} from '@/types/waqaf';

interface DonationStatusPageProps {
    code?: string;
    receipt?: PublicDonationReceipt | null;
    midtransClientKey?: string;
    midtransSnapUrl?: string;
    paymentChannels?: PaymentChannelOption[];
}

function extractCodeFromUrl(url: string): string {
    const pathname = url.split('?')[0] ?? '';
    const segments = pathname.split('/').filter(Boolean);

    return decodeURIComponent(segments[segments.length - 1] ?? '');
}

function formatRemainingCountdown(expiresAtIso: string, nowMs: number): string {
    const targetMs = new Date(expiresAtIso).getTime();
    const diffSeconds = Math.max(0, Math.floor((targetMs - nowMs) / 1000));

    const hours = Math.floor(diffSeconds / 3600);
    const minutes = Math.floor((diffSeconds % 3600) / 60);
    const seconds = diffSeconds % 60;

    if (hours > 0) {
        return `${String(hours).padStart(2, '0')}j ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}d`;
    }

    return `${String(minutes).padStart(2, '0')} menit ${String(seconds).padStart(2, '0')} detik`;
}

export default function DonationStatusPage({
    receipt: propReceipt,
    paymentChannels = PAYMENT_CHANNELS,
}: DonationStatusPageProps) {
    const { url } = usePage();
    const urlCode = useMemo(() => extractCodeFromUrl(url), [url]);

    const [receipt, setLocalReceipt] = useState<
        PublicDonationReceipt | undefined
    >(() => propReceipt ?? getMockDonationByCode(urlCode));
    const [nowMs, setNowMs] = useState<number>(() => Date.now());
    const [instructionsOpen, setInstructionsOpen] = useState<boolean>(true);
    const [copiedText, copy] = useClipboard();

    useEffect(() => {
        if (propReceipt) {
            setLocalReceipt(propReceipt);
            return;
        }
        setLocalReceipt(getMockDonationByCode(urlCode));
    }, [propReceipt, urlCode]);

    useEffect(() => {
        if (!receipt || receipt.status !== 'pending') {
            return;
        }

        const interval = window.setInterval(() => {
            setNowMs(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, [receipt]);

    // Real-time lightweight status polling (checks every 3s without page refresh, stops on finish)
    useEffect(() => {
        if (!receipt || receipt.status !== 'pending') {
            return;
        }

        let isPolling = true;

        const checkStatus = async () => {
            if (!isPolling || document.visibilityState === 'hidden') {
                return;
            }

            try {
                const res = await fetch(
                    `/donasi/${receipt.publicCode}/check-status`,
                    {
                        headers: { Accept: 'application/json' },
                    },
                );

                if (res.ok) {
                    const data = (await res.json()) as {
                        status: DonationStatus;
                        isPaid: boolean;
                        paidAtIso?: string;
                        certificateCode?: string;
                    };

                    if (data.isPaid || data.status !== 'pending') {
                        isPolling = false;
                        setLocalReceipt((prev) =>
                            prev
                                ? {
                                      ...prev,
                                      status: data.status,
                                      paidAtIso:
                                          data.paidAtIso ?? prev.paidAtIso,
                                      certificateCode:
                                          data.certificateCode ??
                                          prev.certificateCode,
                                  }
                                : prev,
                        );

                        if (data.isPaid) {
                            toast.success(
                                'Alhamdulillah! Pembayaran Anda telah terverifikasi lunas.',
                            );
                            router.reload({ only: ['receipt'] });
                        }
                    }
                }
            } catch {
                // Ignore transient network errors
            }
        };

        const timer = window.setInterval(checkStatus, 3000);

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible' && isPolling) {
                void checkStatus();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            isPolling = false;
            window.clearInterval(timer);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
        };
    }, [receipt?.publicCode, receipt?.status]);
    if (!receipt) {
        return (
            <>
                <Head title="Data Transaksi Tidak Ditemukan" />
                <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
                    <h1 className="font-display text-2xl font-bold text-[var(--waqaf-ink)]">
                        Data transaksi tidak ditemukan
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--waqaf-ink-muted)]">
                        Kode transaksi tidak ditemukan pada sesi ini. Anda dapat
                        mencari kembali transaksi menggunakan Nomor Referensi
                        Invoice dan Nomor WhatsApp pada halaman Cek Donasi.
                    </p>
                    <div className="mt-6 flex justify-center gap-3">
                        <Link
                            href="/cek-donasi"
                            className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--waqaf-accent-hover)]"
                        >
                            Buka Halaman Cek Donasi
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    const channel =
        paymentChannels.find(
            (item) => item.code === receipt.paymentChannelCode,
        ) ??
        findPaymentChannelByCode(receipt.paymentChannelCode) ??
        paymentChannels[0];

    const statusBadgeLabel: Record<DonationStatus, string> = {
        pending: 'Menunggu Pembayaran',
        paid: 'Lunas Terverifikasi',
        expired: 'Waktu Pembayaran Berakhir',
        failed: 'Pembayaran Gagal',
    };

    const [isDownloadingCert, setIsDownloadingCert] = useState(false);
    const [isDownloadingReceipt, setIsDownloadingReceipt] = useState(false);

    const handleDownloadCertPng = async () => {
        if (!receipt) {
            return;
        }
        setIsDownloadingCert(true);
        try {
            await downloadCertificatePng(receipt);
            toast.success(
                'Sertifikat Apresiasi Wakaf (PNG HD) berhasil diunduh.',
            );
        } catch {
            toast.error('Gagal mengunduh sertifikat.');
        } finally {
            setIsDownloadingCert(false);
        }
    };

    const handleDownloadReceiptPng = async () => {
        if (!receipt) {
            return;
        }
        setIsDownloadingReceipt(true);
        try {
            await downloadReceiptPng(receipt);
            toast.success('Kuitansi Bukti Setoran (PNG HD) berhasil diunduh.');
        } catch {
            toast.error('Gagal mengunduh kuitansi.');
        } finally {
            setIsDownloadingReceipt(false);
        }
    };

    const handlePrintSinglePage = (mode: 'certificate' | 'receipt') => {
        document.body.classList.remove(
            'print-certificate-only',
            'print-receipt-only',
        );
        if (mode === 'certificate') {
            document.body.classList.add('print-certificate-only');
        } else {
            document.body.classList.add('print-receipt-only');
        }
        window.print();
        window.addEventListener(
            'afterprint',
            () => {
                document.body.classList.remove(
                    'print-certificate-only',
                    'print-receipt-only',
                );
            },
            { once: true },
        );
    };

    return (
        <>
            <Head title={`Status Setoran ${receipt.invoiceNo}`} />

            <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
                <div
                    id="kuitansi-setoran-print-area"
                    className="print-receipt-section rounded-2xl border border-[var(--waqaf-border)] bg-white p-6 shadow-xs sm:p-8"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--waqaf-border)] pb-5">
                        <div className="flex items-center gap-3.5">
                            <img
                                src="/assets/logo.webp"
                                alt={`Logo ${FOUNDATION_IDENTITY.name}`}
                                width={48}
                                height={48}
                                className="size-12 rounded-xl border border-slate-100 bg-white object-contain p-1 shadow-2xs"
                            />
                            <div>
                                <p className="text-xs font-medium text-[var(--waqaf-ink-muted)]">
                                    Nomor Referensi Invoice
                                </p>
                                <p className="font-display mt-0.5 text-lg font-bold text-[var(--waqaf-ink)] tabular-nums">
                                    {receipt.invoiceNo}
                                </p>
                            </div>
                        </div>
                        <span
                            className={cn(
                                'rounded-md px-3 py-1 text-xs font-semibold',
                                receipt.status === 'paid'
                                    ? 'bg-[var(--waqaf-accent-soft)] text-[var(--waqaf-accent)]'
                                    : 'bg-[var(--waqaf-tag-bg)] text-[var(--waqaf-ink)]',
                            )}
                        >
                            {statusBadgeLabel[receipt.status]}
                        </span>
                    </div>

                    {receipt.status === 'pending' && (
                        <div className="mt-6 space-y-6">
                            <div className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-4 sm:flex-row sm:items-center">
                                <span className="text-xs font-medium text-[var(--waqaf-ink-muted)]">
                                    Selesaikan pembayaran sebelum batas waktu:
                                </span>
                                <span className="font-display text-sm font-bold text-[var(--waqaf-accent)] tabular-nums">
                                    {formatRemainingCountdown(
                                        receipt.expiresAtIso,
                                        nowMs,
                                    )}
                                </span>
                            </div>

                            {receipt.paymentChannelCode === 'qris' ? (
                                <div className="flex flex-col items-center rounded-2xl border border-[var(--waqaf-border)] bg-white p-6 text-center">
                                    <p className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                        Pindai Kode QRIS Nasional Otomatis
                                    </p>
                                    <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)]">
                                        Merchant:{' '}
                                        {FOUNDATION_IDENTITY.waqafBodyName}
                                    </p>

                                    <div
                                        aria-label="Kode QRIS Pembayaran"
                                        className="mt-4 rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
                                    >
                                        <img
                                            src={
                                                receipt.qrImageUrl ||
                                                `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(receipt.paymentCode)}`
                                            }
                                            alt="Kode QRIS Nasional"
                                            className="size-52 rounded-lg object-contain"
                                        />
                                    </div>

                                    <div className="mt-2.5 flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                void copy(receipt.paymentCode)
                                            }
                                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                                        >
                                            <CopyIcon className="size-3.5" />
                                            <span>
                                                {copiedText ===
                                                receipt.paymentCode
                                                    ? 'Kode QRIS Tersalin'
                                                    : 'Salin String QRIS untuk Simulator'}
                                            </span>
                                        </button>
                                    </div>
                                    <p className="mt-3 text-xs text-slate-500">
                                        Arahkan kamera aplikasi perbankan
                                        syariah (BYOND, BSI Mobile, Muamalat
                                        DIN) atau dompet digital Anda (GoPay,
                                        ShopeePay, dll) ke kode QR di atas.
                                    </p>

                                    <p className="mt-3 text-xs text-[var(--waqaf-ink-muted)] tabular-nums">
                                        NMID: ID102600089104 ·{' '}
                                        {receipt.invoiceNo}
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-[var(--waqaf-border)] bg-white p-6">
                                    <p className="text-xs font-semibold text-[var(--waqaf-ink-muted)] uppercase">
                                        {channel.label}
                                    </p>
                                    <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-3.5">
                                        <div>
                                            <p className="text-[11px] text-[var(--waqaf-ink-muted)]">
                                                Nomor Virtual Account
                                            </p>
                                            <p className="font-display mt-0.5 text-xl font-bold tracking-wider text-[var(--waqaf-ink)] tabular-nums">
                                                {receipt.paymentCode}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                void copy(receipt.paymentCode)
                                            }
                                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--waqaf-border-strong)] bg-white px-3 text-xs font-semibold text-[var(--waqaf-ink)] hover:bg-[var(--waqaf-surface-subtle)]"
                                        >
                                            <CopyIcon className="size-3.5" />
                                            <span>
                                                {copiedText ===
                                                receipt.paymentCode
                                                    ? 'Tersalin'
                                                    : 'Salin'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            <Collapsible
                                open={instructionsOpen}
                                onOpenChange={setInstructionsOpen}
                                className="rounded-xl border border-[var(--waqaf-border)] bg-white"
                            >
                                <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[var(--waqaf-ink)]">
                                    <span>
                                        Panduan Cara Pembayaran ({channel.label}
                                        )
                                    </span>
                                    <ChevronDownIcon
                                        className={cn(
                                            'size-4 text-[var(--waqaf-ink-muted)] transition-transform',
                                            instructionsOpen && 'rotate-180',
                                        )}
                                    />
                                </CollapsibleTrigger>
                                <CollapsibleContent className="border-t border-[var(--waqaf-border)] px-5 py-4">
                                    <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        {channel.instructions.map(
                                            (stepText, index) => (
                                                <li key={index}>{stepText}</li>
                                            ),
                                        )}
                                    </ol>
                                </CollapsibleContent>
                            </Collapsible>
                        </div>
                    )}

                    {(receipt.status === 'expired' ||
                        receipt.status === 'failed') && (
                        <div className="mt-6 rounded-xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-6 text-center">
                            <h2 className="font-display text-lg font-bold text-[var(--waqaf-ink)]">
                                Tagihan ini sudah melewati batas waktu
                                pembayaran
                            </h2>
                            <p className="mt-1 text-sm text-[var(--waqaf-ink-muted)]">
                                Silakan buat ulang kode pembayaran baru untuk
                                melanjutkan niat baik Anda pada program ini.
                            </p>
                            <div className="mt-5">
                                <Link
                                    href={`/program/${encodeURIComponent(receipt.programSlug)}`}
                                    className="inline-flex h-11 items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--waqaf-accent-hover)]"
                                >
                                    Buat Ulang Pembayaran
                                </Link>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 border-t border-[var(--waqaf-border)] pt-6">
                        <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                            Rincian Setoran{' '}
                            {receipt.akadType === 'wakaf' ? 'Wakaf' : 'Infaq'}
                        </h2>

                        <dl className="mt-4 divide-y divide-[var(--waqaf-border)] border-y border-[var(--waqaf-border)] text-sm">
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-[var(--waqaf-ink-muted)]">
                                    Program Tujuan
                                </dt>
                                <dd className="text-right font-semibold text-[var(--waqaf-ink)]">
                                    {receipt.programTitle}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-[var(--waqaf-ink-muted)]">
                                    Nama Wakif / Donatur
                                </dt>
                                <dd className="text-right font-medium text-[var(--waqaf-ink)]">
                                    {receipt.donorDisplayName}
                                </dd>
                            </div>
                            {receipt.onBehalfOf && (
                                <div className="flex justify-between gap-4 py-3">
                                    <dt className="text-[var(--waqaf-ink-muted)]">
                                        Wakaf Atas Nama
                                    </dt>
                                    <dd className="text-right font-semibold text-[var(--waqaf-ink)]">
                                        {receipt.onBehalfOf}
                                    </dd>
                                </div>
                            )}
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="text-[var(--waqaf-ink-muted)]">
                                    Nominal Pokok{' '}
                                    {receipt.akadType === 'wakaf'
                                        ? 'Wakaf'
                                        : 'Infaq'}
                                </dt>
                                <dd className="font-display text-right font-bold text-[var(--waqaf-ink)] tabular-nums">
                                    {formatRupiah(receipt.baseAmount)}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4 py-3">
                                <dt className="font-display font-bold text-[var(--waqaf-ink)]">
                                    Total Pembayaran
                                </dt>
                                <dd className="font-display text-right text-base font-bold text-[var(--waqaf-accent)] tabular-nums">
                                    {formatRupiah(receipt.totalAmount)}
                                </dd>
                            </div>
                        </dl>

                        {receipt.status === 'paid' && (
                            <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--waqaf-border)] pt-6">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        disabled={isDownloadingCert}
                                        onClick={handleDownloadCertPng}
                                        data-test="btn-download-cert-png"
                                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#1F4D13] disabled:opacity-50"
                                    >
                                        <DownloadIcon className="size-4" />
                                        <span>
                                            {isDownloadingCert
                                                ? 'Menyiapkan Sertifikat...'
                                                : 'Unduh Sertifikat (PNG HD)'}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isDownloadingReceipt}
                                        onClick={handleDownloadReceiptPng}
                                        data-test="btn-download-receipt-png"
                                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119] disabled:opacity-50"
                                    >
                                        <FileSpreadsheetIcon className="size-4 text-[#286119]" />
                                        <span>
                                            {isDownloadingReceipt
                                                ? 'Menyiapkan Kuitansi...'
                                                : 'Unduh Kuitansi (PNG HD)'}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handlePrintSinglePage(
                                                receipt.akadType === 'wakaf'
                                                    ? 'certificate'
                                                    : 'receipt',
                                            )
                                        }
                                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                                    >
                                        <PrinterIcon className="size-4 text-[#10325E]" />
                                        <span>Cetak PDF (1 Lembar Rapi)</span>
                                    </button>
                                </div>

                                <Link
                                    href="/program"
                                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-[#10325E] hover:border-[#286119] hover:text-[#286119]"
                                >
                                    Lihat Program Lainnya
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {receipt.status === 'paid' && (
                    <section
                        id="sertifikat-wakaf-print-area"
                        aria-labelledby="heading-sertifikat-wakaf"
                        className="mt-8 rounded-3xl border-2 border-[var(--waqaf-accent)] bg-white p-6 shadow-sm sm:p-12"
                    >
                        <div className="flex flex-col items-center text-center">
                            {/* Large, Prominent Al-Fikri Emblem */}
                            <div className="flex size-24 items-center justify-center rounded-2xl border-2 border-[#D9A334] bg-white p-2.5 shadow-md sm:size-28">
                                <img
                                    src="/assets/logo.webp"
                                    alt="Logo Badan Wakaf Al-Fikri"
                                    width={96}
                                    height={96}
                                    className="size-full object-contain"
                                />
                            </div>
                            <p className="mt-4 text-xs font-bold tracking-widest text-[#286119] uppercase sm:text-sm">
                                {FOUNDATION_IDENTITY.waqafBodyName} ·{' '}
                                {FOUNDATION_IDENTITY.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                SK Kemenkumham RI:{' '}
                                {FOUNDATION_IDENTITY.kemenkumhamDecree} · Akta
                                Notaris No. 19 Tahun 2010
                            </p>
                            <h2
                                id="heading-sertifikat-wakaf"
                                className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#10325E] sm:text-4xl"
                            >
                                {receipt.akadType === 'wakaf'
                                    ? 'Sertifikat Apresiasi Wakaf'
                                    : 'Sertifikat Apresiasi Infaq & Sedekah'}
                            </h2>
                            <p className="mt-1 text-xs font-semibold text-[#286119] tabular-nums">
                                Nomor Sertifikat:{' '}
                                {receipt.certificateCode ??
                                    (receipt.akadType === 'infaq'
                                        ? `SAI/UPZ-AF/2026/${receipt.invoiceNo}`
                                        : `SAW/BW-AF/2026/${receipt.invoiceNo}`)}
                            </p>
                            <p
                                dir="rtl"
                                lang="ar"
                                className="font-arabic mt-6 text-2xl leading-loose text-[var(--waqaf-ink)]"
                            >
                                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                            </p>

                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--waqaf-ink-muted)]">
                                {receipt.akadType === 'wakaf'
                                    ? `Pengurus ${FOUNDATION_IDENTITY.waqafBodyName} menyampaikan terima kasih dan apresiasi atas amanah wakaf tunai yang ditunaikan oleh:`
                                    : `Pengurus Unit Pengumpul Zakat (UPZ) ${FOUNDATION_IDENTITY.name} menyampaikan rasa terima kasih dan apresiasi atas amanah infaq/sedekah pendidikan yang ditunaikan oleh:`}
                            </p>

                            <p className="font-display mt-3 text-xl font-bold text-[var(--waqaf-ink)] sm:text-2xl">
                                {receipt.onBehalfOf
                                    ? receipt.onBehalfOf
                                    : receipt.donorDisplayName}
                            </p>
                            {receipt.onBehalfOf && (
                                <p className="mt-0.5 text-xs text-[var(--waqaf-ink-muted)]">
                                    (Ditunaikan melalui wakif:{' '}
                                    {receipt.donorDisplayName})
                                </p>
                            )}

                            <div className="mt-5 rounded-lg border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] px-6 py-3">
                                <p className="text-xs text-[var(--waqaf-ink-muted)]">
                                    Nilai Pokok Wakaf Diterima Utuh 100%
                                </p>
                                <p className="font-display mt-0.5 text-2xl font-bold text-[var(--waqaf-accent)] tabular-nums">
                                    {formatRupiah(receipt.baseAmount)}
                                </p>
                            </div>

                            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--waqaf-ink)]">
                                Untuk peruntukan program{' '}
                                <strong>{receipt.programTitle}</strong>. Semoga
                                Allah Ta'ala menerima amal jariyah ini dan
                                mengalirkan pahalanya tanpa terputus.
                            </p>

                            <div className="mt-8 grid w-full grid-cols-1 items-center gap-6 border-t border-[var(--waqaf-border)] pt-6 text-xs text-[var(--waqaf-ink-muted)] sm:grid-cols-3">
                                <div className="text-center sm:text-left">
                                    <p className="text-sm font-semibold text-[var(--waqaf-ink)]">
                                        {receipt.akadType === 'wakaf'
                                            ? FOUNDATION_IDENTITY.waqafBodyName
                                            : 'Unit Pengumpul Zakat (UPZ) Al-Fikri'}
                                    </p>
                                    <p className="mt-0.5 text-xs">
                                        {FOUNDATION_IDENTITY.name}
                                    </p>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        SK Kemenkumham:{' '}
                                        {FOUNDATION_IDENTITY.kemenkumhamDecree}
                                    </p>
                                </div>

                                {/* QR Verifikasi Dokumen Resmi Yayasan */}
                                <div className="flex flex-col items-center text-center">
                                    <div className="rounded-xl border border-[#D9A334]/40 bg-white p-1.5 shadow-2xs">
                                        <img
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                                                receipt.verificationUrl ||
                                                    `http://waqaf-yayasan-alfikririau.test/donasi/${receipt.publicCode}`,
                                            )}`}
                                            alt="QR Verifikasi Dokumen Resmi"
                                            className="size-20 rounded-lg"
                                        />
                                    </div>
                                    <span className="mt-2 text-[11px] font-semibold text-[#10325E]">
                                        Pindai untuk Verifikasi
                                    </span>
                                    <span className="text-[10px] text-slate-500">
                                        Dokumen Resmi Yayasan
                                    </span>
                                </div>

                                <div className="text-center sm:text-right">
                                    <p className="text-xs text-[var(--waqaf-ink-muted)]">
                                        Ketua Yayasan & Nazhir Wakaf,
                                    </p>
                                    <p className="mt-5 text-sm font-bold text-[#10325E]">
                                        H. Abdul Rasyid S., M.Ed
                                    </p>
                                    <p className="mt-1 border-t border-slate-300 pt-1 text-[11px] text-slate-500 tabular-nums">
                                        Ref: {receipt.invoiceNo}
                                    </p>
                                </div>
                            </div>

                            {/* Bilah Kode Keaslian Dokumen Resmi */}
                            <div className="mt-6 flex w-full flex-col items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs sm:flex-row">
                                <div className="flex items-center gap-2">
                                    <span className="text-slate-600">
                                        Kode Keaslian Dokumen:
                                    </span>
                                    <span className="font-mono font-bold tracking-wider text-[#10325E]">
                                        {receipt.securitySeal ||
                                            `AF-SEC-${receipt.invoiceNo.replace(/\D+/g, '')}-7C3D`}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 font-medium text-[#286119]">
                                    <CheckCircle2 className="size-3.5 text-[#286119]" />
                                    <span>
                                        Tercatat Resmi di Sistem Yayasan
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

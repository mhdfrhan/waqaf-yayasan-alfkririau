import { Head, router } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { findMockDonationByInvoiceAndPhone } from '@/lib/waqaf-storage';
import type { DonationLookupPageProps } from '@/types/waqaf';

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export default function DonationLookupPage({
    initialInvoiceNo = '',
}: DonationLookupPageProps) {
    const [invoiceNo, setInvoiceNo] = useState<string>(initialInvoiceNo);
    const [phone, setPhone] = useState<string>('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSearch = async (event: FormEvent) => {
        event.preventDefault();
        setErrorMessage(null);

        if (!invoiceNo.trim() || !phone.trim()) {
            setErrorMessage(
                'Mohon lengkapi Nomor Referensi Invoice dan Nomor WhatsApp Anda.',
            );
            return;
        }

        try {
            const res = await fetch('/cek-donasi', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invoiceNo: invoiceNo.trim(),
                    phone: phone.trim(),
                }),
            });

            if (res.ok) {
                const data = (await res.json()) as {
                    redirectUrl?: string;
                    receipt?: { publicCode: string };
                };
                if (data.redirectUrl) {
                    router.visit(data.redirectUrl);
                    return;
                }
                if (data.receipt?.publicCode) {
                    router.visit(`/donasi/${data.receipt.publicCode}`);
                    return;
                }
            }

            const matched = findMockDonationByInvoiceAndPhone(invoiceNo, phone);
            if (matched) {
                router.visit(`/donasi/${matched.publicCode}`);
                return;
            }

            const errData = (await res.json().catch(() => null)) as {
                message?: string;
            } | null;
            setErrorMessage(
                errData?.message ??
                    'Data donasi dengan kombinasi nomor referensi dan WhatsApp tersebut tidak ditemukan.',
            );
            return;
        } catch {
            const matched = findMockDonationByInvoiceAndPhone(invoiceNo, phone);
            if (!matched) {
                setErrorMessage(
                    'Data donasi dengan kombinasi nomor referensi dan WhatsApp tersebut tidak ditemukan.',
                );
                return;
            }

            router.visit(`/donasi/${matched.publicCode}`);
        }
    };

    const fillDemoCredentials = (demoInvoice: string, demoPhone: string) => {
        setInvoiceNo(demoInvoice);
        setPhone(demoPhone);
        setErrorMessage(null);
    };

    return (
        <>
            <Head title="Cek Status Donasi & Cetak Sertifikat" />

            <PageHeaderBanner
                title="Cek Status Donasi & Bukti Setoran"
                description="Masukkan Nomor Referensi Invoice beserta Nomor WhatsApp yang Anda gunakan saat pengisian form untuk melihat instruksi pembayaran atau mencetak Sertifikat Apresiasi Wakaf."
                maxWidthClassName="max-w-xl"
            />

            <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:px-8">
                <MotionReveal>
                    <form
                        onSubmit={(e) => void handleSearch(e)}
                        noValidate
                        className="mt-8 space-y-5 rounded-xl border border-[var(--waqaf-border)] bg-white p-6 sm:p-8"
                    >
                        <div>
                            <label
                                htmlFor="lookup-invoice-no"
                                className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                            >
                                Nomor Referensi Invoice *
                            </label>
                            <input
                                id="lookup-invoice-no"
                                type="text"
                                required
                                value={invoiceNo}
                                onChange={(e) => setInvoiceNo(e.target.value)}
                                placeholder="Contoh: AF-2611-000089"
                                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-3.5 text-sm font-medium text-[var(--waqaf-ink)] uppercase tabular-nums placeholder:normal-case focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="lookup-phone"
                                className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                            >
                                Nomor WhatsApp Terdaftar *
                            </label>
                            <input
                                id="lookup-phone"
                                type="tel"
                                inputMode="tel"
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Contoh: 081298765432"
                                className="mt-1.5 h-11 w-full rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-3.5 text-sm text-[var(--waqaf-ink)] tabular-nums focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                            />
                        </div>

                        {errorMessage && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50/70 px-4 py-3 text-xs font-medium text-red-800"
                            >
                                {errorMessage}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--waqaf-accent-hover)]"
                        >
                            Tampilkan Status Donasi
                        </button>

                        <p className="text-xs leading-relaxed text-[var(--waqaf-ink-muted)]">
                            Sesuai prinsip Pelindungan Data Pribadi (UU PDP),
                            sistem mewajibkan verifikasi kedua data di atas agar
                            rincian donasi Anda tetap terlindungi.
                        </p>
                    </form>

                    <div className="mt-6 rounded-xl border border-dashed border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-5">
                        <p className="text-xs font-semibold text-[var(--waqaf-ink)]">
                            Contoh Data Pratinjau (Klik untuk mengisi otomatis):
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2.5">
                            <button
                                type="button"
                                onClick={() =>
                                    fillDemoCredentials(
                                        'AF-2611-000089',
                                        '081298765432',
                                    )
                                }
                                className="cursor-pointer rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-3 py-2 text-xs font-semibold text-[var(--waqaf-ink)] tabular-nums hover:border-[var(--waqaf-ink)]"
                            >
                                Demo Lunas: AF-2611-000089 (WA: 081298765432)
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    fillDemoCredentials(
                                        'AF-2611-000104',
                                        '081234567890',
                                    )
                                }
                                className="cursor-pointer rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-3 py-2 text-xs font-semibold text-[var(--waqaf-ink)] tabular-nums hover:border-[var(--waqaf-ink)]"
                            >
                                Demo Menunggu QRIS: AF-2611-000104 (WA:
                                081234567890)
                            </button>
                        </div>
                    </div>
                </MotionReveal>
            </div>
        </>
    );
}

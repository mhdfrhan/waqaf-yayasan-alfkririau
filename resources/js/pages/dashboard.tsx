import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AwardIcon,
    ClockIcon,
    ExternalLinkIcon,
    HeartHandshakeIcon,
    Link2Icon,
    LogOutIcon,
    ShieldCheckIcon,
    UserCogIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import { formatRupiah } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { getAllMockDonations } from '@/lib/waqaf-storage';
import type { DonationStatus, PublicDonationReceipt } from '@/types/waqaf';

const STATUS_LABELS: Record<DonationStatus, string> = {
    pending: 'Menunggu Pembayaran',
    paid: 'Lunas Terverifikasi',
    expired: 'Kedaluwarsa',
    failed: 'Gagal',
};

interface DonorDashboardPageProps extends SharedAdminAuthProps {
    receipts?: PublicDonationReceipt[];
}

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function mergeReceipts(
    serverReceipts?: PublicDonationReceipt[],
): PublicDonationReceipt[] {
    const combined = [...(serverReceipts ?? []), ...getAllMockDonations()];
    const seen = new Set<string>();
    const unique: PublicDonationReceipt[] = [];

    for (const item of combined) {
        const key = item.publicCode.toUpperCase();
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique;
}

export default function DonorDashboardPage({
    receipts: propReceipts,
}: {
    receipts?: PublicDonationReceipt[];
}) {
    const { props } = usePage<DonorDashboardPageProps>();
    const user = props.auth?.user ?? null;
    const demoAccounts = props.demo_accounts ?? [];
    const serverReceipts = propReceipts ?? props.receipts;

    const [receipts, setReceipts] = useState<PublicDonationReceipt[]>(() =>
        mergeReceipts(serverReceipts),
    );
    const [statusFilter, setStatusFilter] = useState<'semua' | DonationStatus>(
        'semua',
    );
    const [guestInvoiceInput, setGuestInvoiceInput] = useState('');
    const [guestPhoneInput, setGuestPhoneInput] = useState('');
    const [isLinking, setIsLinking] = useState(false);

    useEffect(() => {
        setReceipts(mergeReceipts(serverReceipts));
    }, [serverReceipts]);
    const filteredReceipts = useMemo(() => {
        if (statusFilter === 'semua') {
            return receipts;
        }

        return receipts.filter((r) => r.status === statusFilter);
    }, [receipts, statusFilter]);

    const summary = useMemo(() => {
        const paid = receipts.filter((r) => r.status === 'paid');
        const wakafTotal = paid
            .filter((r) => r.akadType === 'wakaf')
            .reduce((acc, item) => acc + item.baseAmount, 0);
        const infaqTotal = paid
            .filter((r) => r.akadType === 'infaq')
            .reduce((acc, item) => acc + item.baseAmount, 0);
        const certs = paid.filter((r) => r.akadType === 'wakaf').length;

        return {
            totalCount: receipts.length,
            wakafTotal,
            infaqTotal,
            certs,
        };
    }, [receipts]);

    const handleLinkGuestDonation = async () => {
        if (!guestInvoiceInput.trim()) {
            toast.error('Masukkan Nomor Referensi Invoice terlebih dahulu.');
            return;
        }

        setIsLinking(true);
        try {
            const res = await fetch('/dashboard/link-donation', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    invoiceNo: guestInvoiceInput.trim(),
                    phone: guestPhoneInput.trim() || undefined,
                }),
            });

            if (res.ok) {
                const data = (await res.json()) as {
                    receipt?: PublicDonationReceipt;
                    message?: string;
                };
                if (data.receipt) {
                    const linked = data.receipt;
                    setReceipts((prev) => {
                        const exists = prev.some(
                            (r) =>
                                r.publicCode.toUpperCase() ===
                                linked.publicCode.toUpperCase(),
                        );
                        return exists ? prev : [linked, ...prev];
                    });
                }
                toast.success(
                    data.message ??
                        `Invoice ${guestInvoiceInput.trim().toUpperCase()} berhasil ditautkan ke portofolio akun Anda.`,
                );
                setGuestInvoiceInput('');
                setGuestPhoneInput('');
                return;
            }

            const errData = (await res.json().catch(() => null)) as {
                message?: string;
            } | null;
            toast.error(
                errData?.message ??
                    'Gagal menautkan invoice. Pastikan data invoice dan nomor WhatsApp sesuai.',
            );
        } catch {
            toast.error('Gagal terhubung ke server saat menautkan invoice.');
        } finally {
            setIsLinking(false);
        }
    };

    return (
        <>
            <Head title="Dashboard Akun Wakif" />

            <PageHeaderBanner
                title={`Assalamu'alaikum, ${user?.name ?? 'Wakif Al-Fikri'}`}
                description="Kelola portofolio amal jariyah Anda, unduh Sertifikat Apresiasi Wakaf, dan tautkan transaksi tanpa login ke akun ini."
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-[#A5D27F]">
                            <ShieldCheckIcon className="size-4" />
                            <span>
                                Peran: {user?.role_label ?? 'Wakif / Donatur'}
                            </span>
                        </span>

                        {user?.can_access_admin && (
                            <Link
                                href="/admin"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#4F9A2A] px-4 text-xs font-bold text-white transition hover:bg-[#3D7C20]"
                            >
                                <span>
                                    Buka Panel Kendali Pengurus (/admin)
                                </span>
                                <ExternalLinkIcon className="size-3.5" />
                            </Link>
                        )}

                        <Link
                            href="/settings/profile"
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        >
                            <UserCogIcon className="size-3.5" />
                            <span>Pengaturan Profil</span>
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 transition hover:bg-red-500/20 hover:text-white"
                    >
                        <LogOutIcon className="size-3.5" />
                        <span>Keluar</span>
                    </button>
                </div>
            </PageHeaderBanner>

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                {/* Role Switcher Bar for Demo */}
                {demoAccounts.length > 0 && (
                    <div className="mb-8 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="font-display text-xs font-bold text-[#10325E] sm:text-sm">
                                Mode Uji Peran (Demo Role Switcher)
                            </p>
                            <p className="text-xs text-slate-500">
                                Klik salah satu peran pengurus di samping untuk
                                berpindah langsung ke Panel Admin:
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {demoAccounts.map((demo) => {
                                const active = user?.role === demo.role;

                                return (
                                    <button
                                        key={demo.role}
                                        type="button"
                                        onClick={() =>
                                            router.post('/auth/demo-login', {
                                                role: demo.role,
                                            })
                                        }
                                        className={cn(
                                            'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                                            active
                                                ? 'border-[#286119] bg-[#286119] text-white'
                                                : 'border-slate-200 bg-slate-50 text-[#10325E] hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]',
                                        )}
                                    >
                                        {demo.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Summary Stat Row */}
                <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <dt className="text-xs font-medium text-slate-500">
                            Wakaf Terverifikasi
                        </dt>
                        <dd className="font-display mt-1.5 text-xl font-extrabold text-[#286119] tabular-nums sm:text-2xl">
                            {formatRupiah(summary.wakafTotal)}
                        </dd>
                    </div>

                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <dt className="text-xs font-medium text-slate-500">
                            Infaq Pendidikan
                        </dt>
                        <dd className="font-display mt-1.5 text-xl font-extrabold text-[#10325E] tabular-nums group-hover:text-[#286119] sm:text-2xl">
                            {formatRupiah(summary.infaqTotal)}
                        </dd>
                    </div>

                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <dt className="text-xs font-medium text-slate-500">
                            Sertifikat Wakaf Terbit
                        </dt>
                        <dd className="font-display mt-1.5 text-xl font-extrabold text-[#10325E] tabular-nums group-hover:text-[#286119] sm:text-2xl">
                            {summary.certs} dokumen
                        </dd>
                    </div>

                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <dt className="text-xs font-medium text-slate-500">
                            Total Transaksi Tercatat
                        </dt>
                        <dd className="font-display mt-1.5 text-xl font-extrabold text-[#10325E] tabular-nums group-hover:text-[#286119] sm:text-2xl">
                            {summary.totalCount} kali
                        </dd>
                    </div>
                </dl>

                {/* Guest Donation Linker + Portfolio List */}
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                            <h2 className="font-display text-lg font-bold text-[#10325E] sm:text-xl">
                                Riwayat Wakaf, Infaq & Sertifikat Saya
                            </h2>

                            <div
                                role="tablist"
                                aria-label="Filter status riwayat"
                                className="flex flex-wrap gap-1.5"
                            >
                                {(
                                    [
                                        { id: 'semua', label: 'Semua' },
                                        { id: 'paid', label: 'Lunas' },
                                        { id: 'pending', label: 'Menunggu' },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={statusFilter === tab.id}
                                        onClick={() => setStatusFilter(tab.id)}
                                        className={cn(
                                            'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                                            statusFilter === tab.id
                                                ? 'border-[#0B2216] bg-[#0B2216] text-white'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-[#0B2216]',
                                        )}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            {filteredReceipts.map((item) => (
                                <article
                                    key={item.publicCode}
                                    className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 transition-colors group-hover:border-[#4F9A2A]/20">
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="font-display font-bold text-[#10325E] tabular-nums">
                                                {item.invoiceNo}
                                            </span>
                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-[#10325E] uppercase transition-colors group-hover:bg-white">
                                                {item.akadType}
                                            </span>
                                        </div>

                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2F9EC] px-2.5 py-1 text-xs font-semibold text-[#286119] transition-colors group-hover:bg-white">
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

                                    <div className="mt-3.5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <h3 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                                {item.programTitle}
                                            </h3>
                                            {item.onBehalfOf && (
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    Wakaf atas nama:{' '}
                                                    {item.onBehalfOf}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                                            <p className="font-display text-base font-bold text-[#286119] tabular-nums">
                                                {formatRupiah(item.baseAmount)}
                                            </p>
                                            <Link
                                                href={`/donasi/${item.publicCode}`}
                                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] transition-colors group-hover:border-[#3D7C20] group-hover:bg-[#3D7C20] group-hover:text-white"
                                            >
                                                <span>
                                                    {item.status === 'paid' &&
                                                    item.akadType === 'wakaf'
                                                        ? 'Unduh Sertifikat'
                                                        : 'Lihat Bukti'}
                                                </span>
                                                <ExternalLinkIcon className="size-3.5" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>

                    <aside className="space-y-4 lg:col-span-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6">
                            <div className="flex items-center gap-2">
                                <Link2Icon className="size-4 text-[#286119]" />
                                <h2 className="font-display text-base font-bold text-[#10325E]">
                                    Tautkan Donasi Tanpa Login
                                </h2>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                Pernah berwakaf sebelum masuk ke akun? Masukkan
                                Nomor Referensi Invoice dan nomor WhatsApp yang digunakan saat donasi untuk menautkannya ke
                                portofolio Anda.
                            </p>
                            <div className="mt-4 space-y-2.5">
                                <input
                                    type="text"
                                    value={guestInvoiceInput}
                                    onChange={(e) =>
                                        setGuestInvoiceInput(e.target.value)
                                    }
                                    placeholder="Nomor Invoice: AF-2611-000104"
                                    aria-label="Nomor Referensi Invoice Guest"
                                    disabled={isLinking}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] uppercase tabular-nums placeholder:normal-case focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden disabled:bg-slate-50"
                                />
                                <input
                                    type="tel"
                                    value={guestPhoneInput}
                                    onChange={(e) =>
                                        setGuestPhoneInput(e.target.value)
                                    }
                                    placeholder="No. WhatsApp Donasi (contoh: 0812...)"
                                    aria-label="Nomor WhatsApp Donatur"
                                    disabled={isLinking}
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] tabular-nums focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden disabled:bg-slate-50"
                                />
                                <button
                                    type="button"
                                    disabled={isLinking}
                                    onClick={() =>
                                        void handleLinkGuestDonation()
                                    }
                                    className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-[#3D7C20] px-4 text-xs font-bold text-white transition hover:bg-[#286119] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isLinking ? 'Memverifikasi...' : 'Tautkan Invoice ke Akun Saya'}
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-[#0B2216] p-6 text-white">
                            <HeartHandshakeIcon className="size-6 text-[#A5D27F]" />
                            <h3 className="font-display mt-3 text-base font-bold text-white">
                                Tambah Amal Jariyah Baru
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                Pilih program pembangunan ruang kelas, masjid,
                                mushaf tahfidz, atau beasiswa santri.
                            </p>
                            <Link
                                href="/program"
                                className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#4F9A2A] px-4 text-xs font-bold text-white transition hover:bg-[#3D7C20]"
                            >
                                Lihat Katalog Program
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </>
    );
}

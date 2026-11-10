import { Head, Link, usePage } from '@inertiajs/react';
import {
    CheckCircle2Icon,
    DownloadIcon,
    ExternalLinkIcon,
    FileSpreadsheetIcon,
    MessageSquareIcon,
    PencilIcon,
    PlusCircleIcon,
    RotateCcwIcon,
    SearchIcon,
    Trash2Icon,
    UsersIcon,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DataPagination,
    paginateItems,
} from '@/components/waqaf/data-pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { PROGRAM_CATEGORIES } from '@/data/mock-waqaf';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import { appendAuditLog, getAdminPrograms } from '@/lib/admin-storage';
import {
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import { exportDonationsReport } from '@/lib/export-reports';
import { cn } from '@/lib/utils';
import {
    deleteMockDonation,
    getAllMockDonations,
    saveMockDonation,
    updateMockDonationDetails,
    updateMockDonationStatus,
} from '@/lib/waqaf-storage';
import type {
    AkadType,
    DonationStatus,
    PaymentChannelCode,
    ProgramDetail,
    PublicDonationReceipt,
} from '@/types/waqaf';

interface AdminDonationsProps extends SharedAdminAuthProps {
    programs?: ProgramDetail[];
    receipts?: PublicDonationReceipt[];
}

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

async function sendAdminJson<T>(
    url: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    payload?: Record<string, unknown>,
): Promise<T | null> {
    try {
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': getXsrfToken(),
            },
            body: payload ? JSON.stringify(payload) : undefined,
        });
        if (!response.ok) {
            return null;
        }
        return (await response.json()) as T;
    } catch {
        return null;
    }
}

export default function AdminDonationsPage() {
    const page = usePage<AdminDonationsProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(page.props.auth?.is_read_only);

    const [programs] = useState<ProgramDetail[]>(
        () => page.props.programs ?? getAdminPrograms(),
    );
    const [receipts, setReceipts] = useState<PublicDonationReceipt[]>(
        () => page.props.receipts ?? getAllMockDonations(),
    );
    const [activeTab, setActiveTab] = useState<'transactions' | 'donors'>(
        'transactions',
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'semua' | DonationStatus>(
        'semua',
    );
    const [akadFilter, setAkadFilter] = useState<'semua' | AkadType>('semua');
    const [txPage, setTxPage] = useState(1);
    const [txPageSize, setTxPageSize] = useState(10);
    const [donorSearch, setDonorSearch] = useState('');
    const [donorPage, setDonorPage] = useState(1);
    const [donorPageSize, setDonorPageSize] = useState(9);

    // Create / Edit Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [editingPublicCode, setEditingPublicCode] = useState<string | null>(
        null,
    );
    const [formProgramSlug, setFormProgramSlug] = useState(
        programs[0]?.slug ?? 'pembangunan-masjid-green-school',
    );
    const [formAmountRaw, setFormAmountRaw] = useState('500.000');
    const [formDonorName, setFormDonorName] = useState('');
    const [formDonorPhone, setFormDonorPhone] = useState('081234567890');
    const [formOnBehalfOf, setFormOnBehalfOf] = useState('');
    const [formPrayer, setFormPrayer] = useState('');
    const [formChannel, setFormChannel] =
        useState<PaymentChannelCode>('va_bsi');
    const [formStatus, setFormStatus] = useState<DonationStatus>('paid');

    const filteredReceipts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return receipts.filter((item) => {
            if (statusFilter !== 'semua' && item.status !== statusFilter) {
                return false;
            }
            if (akadFilter !== 'semua' && item.akadType !== akadFilter) {
                return false;
            }
            if (q.length > 0) {
                return (
                    item.invoiceNo.toLowerCase().includes(q) ||
                    item.donorDisplayName.toLowerCase().includes(q) ||
                    item.programTitle.toLowerCase().includes(q) ||
                    (item.onBehalfOf ?? '').toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [receipts, searchQuery, statusFilter, akadFilter]);

    const donorSummaryList = useMemo(() => {
        const map = new Map<
            string,
            {
                name: string;
                totalWakaf: number;
                totalInfaq: number;
                txCount: number;
                latestProgram: string;
                latestInvoice: string;
            }
        >();

        for (const r of receipts) {
            const key = r.donorDisplayName.trim() || 'Hamba Allah';
            const prev = map.get(key) ?? {
                name: key,
                totalWakaf: 0,
                totalInfaq: 0,
                txCount: 0,
                latestProgram: r.programTitle,
                latestInvoice: r.invoiceNo,
            };
            if (r.akadType === 'wakaf') {
                prev.totalWakaf += r.baseAmount;
            } else {
                prev.totalInfaq += r.baseAmount;
            }
            prev.txCount += 1;
            map.set(key, prev);
        }

        return Array.from(map.values());
    }, [receipts]);

    const pagedReceipts = useMemo(
        () => paginateItems(filteredReceipts, txPage, txPageSize),
        [filteredReceipts, txPage, txPageSize],
    );

    const filteredDonors = useMemo(() => {
        const q = donorSearch.trim().toLowerCase();
        if (!q) {
            return donorSummaryList;
        }
        return donorSummaryList.filter(
            (d) =>
                d.name.toLowerCase().includes(q) ||
                d.latestProgram.toLowerCase().includes(q),
        );
    }, [donorSummaryList, donorSearch]);

    const pagedDonors = useMemo(
        () => paginateItems(filteredDonors, donorPage, donorPageSize),
        [filteredDonors, donorPage, donorPageSize],
    );

    const openCreateOfflineModal = () => {
        setEditingPublicCode(null);
        setFormProgramSlug(
            programs[0]?.slug ?? 'pembangunan-masjid-green-school',
        );
        setFormAmountRaw('500.000');
        setFormDonorName('');
        setFormDonorPhone('081234567890');
        setFormOnBehalfOf('');
        setFormPrayer('');
        setFormChannel('va_bsi');
        setFormStatus('paid');
        setModalOpen(true);
    };

    const openEditDonationModal = (item: PublicDonationReceipt) => {
        setEditingPublicCode(item.publicCode);
        setFormProgramSlug(item.programSlug);
        setFormAmountRaw(formatNumberId(item.baseAmount));
        setFormDonorName(item.donorDisplayName);
        setFormDonorPhone('081234567890');
        setFormOnBehalfOf(item.onBehalfOf ?? '');
        setFormPrayer(item.prayer ?? '');
        setFormChannel(item.paymentChannelCode);
        setFormStatus(item.status);
        setModalOpen(true);
    };

    const handleChangeStatus = (
        publicCode: string,
        invoiceNo: string,
        nextStatus: DonationStatus,
    ) => {
        if (isReadOnly) {
            toast.error('Akun Auditor hanya memiliki akses baca (read-only).');
            return;
        }
        updateMockDonationStatus(publicCode, nextStatus);
        setReceipts((prev) =>
            prev.map((item) =>
                item.publicCode === publicCode
                    ? {
                          ...item,
                          status: nextStatus,
                          paidAtIso:
                              nextStatus === 'paid'
                                  ? (item.paidAtIso ?? new Date().toISOString())
                                  : undefined,
                      }
                    : item,
            ),
        );
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Donasi & Verifikasi',
            action: `Mengubah status transaksi ${invoiceNo} menjadi ${nextStatus.toUpperCase()}.`,
        });
        void sendAdminJson<{ receipt?: PublicDonationReceipt }>(
            `/admin/donasi/${encodeURIComponent(publicCode)}/status`,
            'PATCH',
            { status: nextStatus },
        ).then((res) => {
            if (res?.receipt) {
                setReceipts((prev) =>
                    prev.map((item) =>
                        item.publicCode === publicCode ? res.receipt! : item,
                    ),
                );
            }
        });
        toast.success(
            `Status invoice ${invoiceNo} diperbarui menjadi ${nextStatus === 'paid' ? 'Lunas' : nextStatus === 'expired' ? 'Kedaluwarsa / Refund' : 'Menunggu'}.`,
        );
    };

    const handleSaveDonation = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }

        const amount = parseDigitsToNumber(formAmountRaw);
        if (amount < 10_000) {
            toast.error('Nominal donasi minimal Rp 10.000.');
            return;
        }
        if (formDonorName.trim().length < 2) {
            toast.error('Nama wakif/donatur wajib diisi.');
            return;
        }

        const prog =
            programs.find((p) => p.slug === formProgramSlug) ?? programs[0];

        if (editingPublicCode) {
            const targetCode = editingPublicCode;
            const cleanDonor = formDonorName.trim();
            const cleanBehalf = formOnBehalfOf.trim() || undefined;
            const cleanPrayer = formPrayer.trim() || undefined;

            updateMockDonationDetails(targetCode, {
                programSlug: prog?.slug ?? formProgramSlug,
                programTitle: prog?.title ?? 'Program Wakaf Al-Fikri',
                akadType: prog?.akadType ?? 'wakaf',
                donorDisplayName: cleanDonor,
                onBehalfOf: cleanBehalf,
                prayer: cleanPrayer,
                baseAmount: amount,
                paymentChannelCode: formChannel,
                status: formStatus,
            });
            setReceipts((prev) =>
                prev.map((item) =>
                    item.publicCode === targetCode
                        ? {
                              ...item,
                              programSlug: prog?.slug ?? formProgramSlug,
                              programTitle:
                                  prog?.title ?? 'Program Wakaf Al-Fikri',
                              akadType: prog?.akadType ?? 'wakaf',
                              donorDisplayName: cleanDonor,
                              onBehalfOf: cleanBehalf,
                              prayer: cleanPrayer,
                              baseAmount: amount,
                              totalAmount: amount,
                              paymentChannelCode: formChannel,
                              status: formStatus,
                          }
                        : item,
                ),
            );
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Donasi & Verifikasi',
                action: `Mengedit data transaksi ${targetCode} (${cleanDonor}, ${formatRupiah(amount)}).`,
            });
            void sendAdminJson<{ receipt?: PublicDonationReceipt }>(
                `/admin/donasi/${encodeURIComponent(targetCode)}`,
                'PUT',
                {
                    program_slug: prog?.slug ?? formProgramSlug,
                    donor_name: cleanDonor,
                    on_behalf_of: cleanBehalf ?? null,
                    prayer: cleanPrayer ?? null,
                    base_amount: amount,
                    akad_type: prog?.akadType ?? 'wakaf',
                    payment_channel_code: formChannel,
                    status: formStatus,
                },
            ).then((res) => {
                if (res?.receipt) {
                    setReceipts((prev) =>
                        prev.map((item) =>
                            item.publicCode === targetCode
                                ? res.receipt!
                                : item,
                        ),
                    );
                }
            });
            toast.success('Perubahan data transaksi donasi berhasil disimpan.');
        } else {
            const created = saveMockDonation({
                programSlug: prog?.slug ?? 'pembangunan-masjid-green-school',
                programTitle: prog?.title ?? 'Program Wakaf Al-Fikri',
                akadType: prog?.akadType ?? 'wakaf',
                donorName: formDonorName.trim(),
                phone: formDonorPhone.trim() || '081234567890',
                hideDonorName: false,
                onBehalfOf: formOnBehalfOf.trim() || undefined,
                prayer: formPrayer.trim() || undefined,
                baseAmount: amount,
                feeAmount: 0,
                feeCoveredByDonor: false,
                paymentChannelCode: formChannel,
                expiryMinutes: 1440,
            });

            const optimisticReceipt: PublicDonationReceipt =
                formStatus === 'paid'
                    ? (updateMockDonationStatus(created.publicCode, 'paid') ?? {
                          ...created,
                          status: 'paid',
                      })
                    : created;

            const tempCode = optimisticReceipt.publicCode;
            setReceipts((prev) => [optimisticReceipt, ...prev]);
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Donasi & Verifikasi',
                action: `Mencatat donasi offline baru ${optimisticReceipt.invoiceNo} atas nama ${formDonorName.trim()} sebesar ${formatRupiah(amount)}.`,
            });
            void sendAdminJson<{ receipt?: PublicDonationReceipt }>(
                '/admin/donasi',
                'POST',
                {
                    program_slug:
                        prog?.slug ?? 'pembangunan-masjid-green-school',
                    program_title: prog?.title ?? 'Program Wakaf Al-Fikri',
                    akad_type: prog?.akadType ?? 'wakaf',
                    donor_name: formDonorName.trim(),
                    phone: formDonorPhone.trim() || '081234567890',
                    on_behalf_of: formOnBehalfOf.trim() || null,
                    prayer: formPrayer.trim() || null,
                    base_amount: amount,
                    payment_channel_code: formChannel,
                    status: formStatus,
                },
            ).then((res) => {
                if (res?.receipt) {
                    setReceipts((prev) =>
                        prev.map((item) =>
                            item.publicCode === tempCode ? res.receipt! : item,
                        ),
                    );
                }
            });
            toast.success(
                `Donasi offline ${optimisticReceipt.invoiceNo} berhasil dibukukan.`,
            );
        }

        setModalOpen(false);
    };

    const handleDeleteDonation = (item: PublicDonationReceipt) => {
        if (isReadOnly) {
            return;
        }
        deleteMockDonation(item.publicCode);
        setReceipts((prev) =>
            prev.filter((r) => r.publicCode !== item.publicCode),
        );
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Donasi & Verifikasi',
            action: `Menghapus entri transaksi ${item.invoiceNo} (${item.donorDisplayName}).`,
        });
        void sendAdminJson(
            `/admin/donasi/${encodeURIComponent(item.publicCode)}`,
            'DELETE',
        );
        toast.success(`Transaksi ${item.invoiceNo} telah dihapus.`);
    };

    return (
        <>
            <Head title="Donasi & Verifikasi - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Manajemen Donasi, Verifikasi & Data Wakif
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Verifikasi pembayaran QRIS/VA otomatis, catat donasi
                        offline, edit rincian wakif, dan unduh laporan Excel.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            exportDonationsReport(filteredReceipts, 'xls');
                            toast.success(
                                'Laporan Donasi (.xls) berhasil diunduh.',
                            );
                        }}
                        data-test="btn-export-donations-xls"
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                    >
                        <FileSpreadsheetIcon className="size-4 text-[#286119]" />
                        <span>Export Excel (.xls)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            exportDonationsReport(filteredReceipts, 'csv');
                            toast.success(
                                'Laporan Donasi (.csv) berhasil diunduh.',
                            );
                        }}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                    >
                        <DownloadIcon className="size-3.5 text-[#286119]" />
                        <span>CSV</span>
                    </button>

                    {!isReadOnly && (
                        <button
                            type="button"
                            onClick={openCreateOfflineModal}
                            data-test="btn-open-offline-donation"
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            <PlusCircleIcon className="size-4" />
                            <span>Catat Donasi Offline / Tunai</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Sub-navigation Tabs: Transactions vs Donors Database (F-ADM-09) */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div
                    role="tablist"
                    aria-label="Pilih tampilan modul donasi"
                    className="inline-flex rounded-2xl border border-slate-200 bg-white p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'transactions'}
                        onClick={() => setActiveTab('transactions')}
                        className={cn(
                            'cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-colors',
                            activeTab === 'transactions'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        Daftar Transaksi & Verifikasi ({receipts.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'donors'}
                        onClick={() => setActiveTab('donors')}
                        className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors',
                            activeTab === 'donors'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        <UsersIcon className="size-3.5" />
                        <span>
                            Database Wakif & Donatur ({donorSummaryList.length})
                        </span>
                    </button>
                </div>
            </div>

            {activeTab === 'transactions' ? (
                <>
                    {/* Search & Filter Row */}
                    <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nomor invoice, nama wakif, atas nama, atau judul program..."
                                aria-label="Cari transaksi donasi"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pr-4 pl-10 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden sm:text-sm"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div
                                role="group"
                                aria-label="Filter status donasi"
                                className="flex flex-wrap items-center gap-1"
                            >
                                {(
                                    [
                                        { id: 'semua', label: 'Semua' },
                                        { id: 'pending', label: 'Menunggu' },
                                        { id: 'paid', label: 'Lunas' },
                                        { id: 'expired', label: 'Kedaluwarsa' },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setStatusFilter(tab.id)}
                                        className={cn(
                                            'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                                            statusFilter === tab.id
                                                ? 'border-[#286119] bg-[#286119] text-white'
                                                : 'border-slate-200 bg-white text-slate-600 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]',
                                        )}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="w-44">
                                <SearchableSelect
                                    value={akadFilter}
                                    onChange={(val) => {
                                        setAkadFilter(
                                            val as 'semua' | AkadType,
                                        );
                                        setTxPage(1);
                                    }}
                                    options={[
                                        { value: 'semua', label: 'Semua Akad' },
                                        { value: 'wakaf', label: 'Wakaf' },
                                        { value: 'infaq', label: 'Infaq' },
                                    ]}
                                    searchPlaceholder="Cari akad..."
                                    aria-label="Filter akad donasi"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        {filteredReceipts.length === 0 ? (
                            <div className="p-10 text-center">
                                <h2 className="font-display text-base font-bold text-[#10325E]">
                                    Tidak Ada Transaksi yang Sesuai Filter
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setStatusFilter('semua');
                                        setAkadFilter('semua');
                                    }}
                                    className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-[#286119] px-4 text-xs font-bold text-white"
                                >
                                    Tampilkan Semua Transaksi
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                                            <th className="px-5 py-3.5">
                                                Invoice & Wakif
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Program & Akad
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Metode
                                            </th>
                                            <th className="px-4 py-3.5 text-right">
                                                Nominal Pokok
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Aksi Pengurus
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {pagedReceipts.map((item) => (
                                            <tr
                                                key={item.publicCode}
                                                className="transition-colors hover:bg-[#F2F9EC]/60"
                                            >
                                                <td className="px-5 py-4 align-top">
                                                    <span className="font-display font-bold text-[#10325E] tabular-nums">
                                                        {item.invoiceNo}
                                                    </span>
                                                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                                                        {item.donorDisplayName}
                                                    </p>
                                                    {item.onBehalfOf && (
                                                        <p className="text-[11px] text-slate-500">
                                                            a.n.{' '}
                                                            {item.onBehalfOf}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-4 align-top">
                                                    <p className="line-clamp-1 max-w-xs font-semibold text-[#10325E]">
                                                        {item.programTitle}
                                                    </p>
                                                    <span className="mt-1 inline-block rounded bg-[#F2F9EC] px-2 py-0.5 text-[11px] font-bold text-[#286119] uppercase">
                                                        {item.akadType}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 align-top font-semibold text-slate-600 uppercase tabular-nums">
                                                    {item.paymentChannelCode}
                                                </td>
                                                <td className="px-4 py-4 text-right align-top font-bold text-[#10325E] tabular-nums">
                                                    {formatRupiah(
                                                        item.baseAmount,
                                                    )}
                                                </td>
                                                <td className="px-4 py-4 align-top">
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold',
                                                            item.status ===
                                                                'paid'
                                                                ? 'bg-[#F2F9EC] text-[#286119]'
                                                                : item.status ===
                                                                    'pending'
                                                                  ? 'bg-amber-50 text-amber-800'
                                                                  : 'bg-slate-100 text-slate-600',
                                                        )}
                                                    >
                                                        {item.status === 'paid'
                                                            ? 'Lunas'
                                                            : item.status ===
                                                                'pending'
                                                              ? 'Menunggu'
                                                              : 'Kedaluwarsa'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right align-top">
                                                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                        {!isReadOnly &&
                                                            item.status !==
                                                                'paid' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleChangeStatus(
                                                                            item.publicCode,
                                                                            item.invoiceNo,
                                                                            'paid',
                                                                        )
                                                                    }
                                                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#286119] px-2.5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                                                >
                                                                    <CheckCircle2Icon className="size-3.5" />
                                                                    <span>
                                                                        Setujui
                                                                    </span>
                                                                </button>
                                                            )}

                                                        {!isReadOnly &&
                                                            item.status ===
                                                                'paid' && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleChangeStatus(
                                                                            item.publicCode,
                                                                            item.invoiceNo,
                                                                            'expired',
                                                                        )
                                                                    }
                                                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-red-300 hover:text-red-700"
                                                                >
                                                                    <RotateCcwIcon className="size-3.5" />
                                                                    <span>
                                                                        Refund
                                                                    </span>
                                                                </button>
                                                            )}

                                                        {!isReadOnly && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEditDonationModal(
                                                                            item,
                                                                        )
                                                                    }
                                                                    title="Edit rincian donasi"
                                                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] transition hover:border-[#286119] hover:bg-[#F2F9EC] hover:text-[#286119]"
                                                                >
                                                                    <PencilIcon className="size-3.5" />
                                                                    <span>
                                                                        Edit
                                                                    </span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteDonation(
                                                                            item,
                                                                        )
                                                                    }
                                                                    title="Hapus donasi"
                                                                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 transition hover:bg-red-50"
                                                                >
                                                                    <Trash2Icon className="size-3.5" />
                                                                </button>
                                                            </>
                                                        )}

                                                        <Link
                                                            href={`/donasi/${item.publicCode}`}
                                                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] transition hover:border-[#286119] hover:text-[#286119]"
                                                        >
                                                            <span>Bukti</span>
                                                            <ExternalLinkIcon className="size-3" />
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <DataPagination
                        currentPage={txPage}
                        totalItems={filteredReceipts.length}
                        pageSize={txPageSize}
                        pageSizeOptions={[10, 25, 50]}
                        onPageChange={setTxPage}
                        onPageSizeChange={setTxPageSize}
                        itemLabel="transaksi"
                    />
                </>
            ) : (
                /* Donor Recap Tab (F-ADM-09) */
                <div className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="relative">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={donorSearch}
                                onChange={(e) => {
                                    setDonorSearch(e.target.value);
                                    setDonorPage(1);
                                }}
                                placeholder="Cari nama wakif/donatur atau program terakhir..."
                                aria-label="Cari donatur"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pr-4 pl-10 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden sm:text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {pagedDonors.map((donor) => (
                            <article
                                key={donor.name}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                            {donor.name}
                                        </h3>
                                        <span className="rounded-md bg-[#F2F9EC] px-2 py-0.5 text-xs font-bold text-[#286119] tabular-nums group-hover:bg-white">
                                            {donor.txCount} transaksi
                                        </span>
                                    </div>
                                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                                        Program terakhir: {donor.latestProgram}
                                    </p>

                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 transition-colors group-hover:border-[#4F9A2A]/20">
                                        <div>
                                            <p className="text-[11px] text-slate-500">
                                                Total Wakaf
                                            </p>
                                            <p className="font-display text-sm font-bold text-[#286119] tabular-nums">
                                                {formatRupiah(donor.totalWakaf)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-slate-500">
                                                Total Infaq
                                            </p>
                                            <p className="font-display text-sm font-bold text-[#10325E] tabular-nums">
                                                {formatRupiah(donor.totalInfaq)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toast.success(
                                                `Pesan apresiasi WhatsApp untuk ${donor.name} (${donor.latestInvoice}) telah dikirim.`,
                                            )
                                        }
                                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#286119] transition hover:border-[#286119] hover:bg-[#286119] hover:text-white"
                                    >
                                        <MessageSquareIcon className="size-3.5" />
                                        <span>Kirim Apresiasi WA</span>
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <DataPagination
                        currentPage={donorPage}
                        totalItems={filteredDonors.length}
                        pageSize={donorPageSize}
                        pageSizeOptions={[9, 18, 36]}
                        onPageChange={setDonorPage}
                        onPageSizeChange={setDonorPageSize}
                        itemLabel="donatur"
                    />
                </div>
            )}

            {/* Create Offline Donation / Edit Donation Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="waqaf-public max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-[#0F1F33] shadow-2xl sm:max-w-4xl sm:p-8">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            {editingPublicCode
                                ? 'Edit Rincian Donasi & Data Wakif'
                                : 'Catat Penerimaan Donasi Offline / Tunai'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            {editingPublicCode
                                ? 'Perbarui nama wakif, atas nama sertifikat, program, nominal, atau status pelunasan.'
                                : 'Gunakan formulir ini untuk mencatat setoran tunai di sekretariat atau transfer langsung.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSaveDonation} className="space-y-4">
                        <div>
                            <label
                                htmlFor="off-program"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Program Wakaf / Infaq
                            </label>
                            <div className="mt-1">
                                <SearchableSelect
                                    value={formProgramSlug}
                                    onChange={(val) => setFormProgramSlug(val)}
                                    options={programs.map((p) => ({
                                        value: p.slug,
                                        label: p.title,
                                        badge: p.akadType.toUpperCase(),
                                        description: p.beneficiaryUnit,
                                        group: p.categorySlug,
                                    }))}
                                    filterGroups={PROGRAM_CATEGORIES.map(
                                        (c) => ({
                                            id: c.slug,
                                            label: c.shortLabel,
                                        }),
                                    )}
                                    placeholder="Pilih program..."
                                    searchPlaceholder="Cari program wakaf / infaq..."
                                    aria-label="Program wakaf atau infaq"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="off-name"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nama Lengkap Wakif
                                </label>
                                <input
                                    id="off-name"
                                    type="text"
                                    required
                                    value={formDonorName}
                                    onChange={(e) =>
                                        setFormDonorName(e.target.value)
                                    }
                                    placeholder="Nama penyetor"
                                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="off-behalf"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Wakaf Atas Nama (Opsional)
                                </label>
                                <input
                                    id="off-behalf"
                                    type="text"
                                    value={formOnBehalfOf}
                                    onChange={(e) =>
                                        setFormOnBehalfOf(e.target.value)
                                    }
                                    placeholder="Contoh: Almarhum H. Abdullah"
                                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="off-amount"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nominal Setoran (Rp)
                                </label>
                                <input
                                    id="off-amount"
                                    type="text"
                                    inputMode="numeric"
                                    required
                                    value={formAmountRaw}
                                    onChange={(e) => {
                                        const num = parseDigitsToNumber(
                                            e.target.value,
                                        );
                                        setFormAmountRaw(
                                            num > 0 ? formatNumberId(num) : '',
                                        );
                                    }}
                                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-bold text-[#10325E] tabular-nums focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="off-channel"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Kanal Penerimaan
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formChannel}
                                        onChange={(val) =>
                                            setFormChannel(
                                                val as PaymentChannelCode,
                                            )
                                        }
                                        options={[
                                            {
                                                value: 'va_bsi',
                                                label: 'Bank Syariah Indonesia (BSI)',
                                            },
                                            {
                                                value: 'va_muamalat',
                                                label: 'Bank Muamalat',
                                            },
                                            {
                                                value: 'qris',
                                                label: 'QRIS Syariah Otomatis',
                                            },
                                            {
                                                value: 'offline',
                                                label: 'Setoran Tunai Kantor',
                                            },
                                        ]}
                                        searchPlaceholder="Cari kanal..."
                                        aria-label="Kanal penerimaan"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="off-status"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Status Setoran
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formStatus}
                                        onChange={(val) =>
                                            setFormStatus(val as DonationStatus)
                                        }
                                        options={[
                                            {
                                                value: 'paid',
                                                label: 'Lunas (Paid)',
                                                badge: 'Lunas',
                                            },
                                            {
                                                value: 'pending',
                                                label: 'Menunggu Verifikasi',
                                            },
                                            {
                                                value: 'expired',
                                                label: 'Kedaluwarsa / Batal',
                                            },
                                        ]}
                                        searchPlaceholder="Cari status..."
                                        aria-label="Status setoran"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="off-prayer"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Doa / Catatan Wakif (Opsional)
                            </label>
                            <input
                                id="off-prayer"
                                type="text"
                                value={formPrayer}
                                onChange={(e) => setFormPrayer(e.target.value)}
                                placeholder="Semoga menjadi amal jariyah..."
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-[#10325E]"
                            />
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="h-10 cursor-pointer rounded-xl bg-[#286119] px-5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                            >
                                {editingPublicCode
                                    ? 'Simpan Perubahan'
                                    : 'Simpan & Bukukan Lunas'}
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircleIcon,
    ArrowRightIcon,
    CheckCircle2Icon,
    ClockIcon,
    DownloadIcon,
    FileSpreadsheetIcon,
    PencilIcon,
    PrinterIcon,
    RefreshCwIcon,
    SearchIcon,
    Trash2Icon,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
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
import { MOCK_TRANSPARENCY_LEDGER } from '@/data/mock-waqaf';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    appendAuditLog,
    type DisbursementRecord,
    getAdminDisbursements,
    getAdminPrograms,
} from '@/lib/admin-storage';
import {
    calculateProgressPercent,
    formatCompactRupiah,
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import {
    exportDisbursementsReport,
    exportDonationsReport,
    exportExecutiveLedgerReport,
    exportProgramsReport,
} from '@/lib/export-reports';
import { cn } from '@/lib/utils';
import {
    deleteMockDonation,
    getAllMockDonations,
    updateMockDonationDetails,
    updateMockDonationStatus,
} from '@/lib/waqaf-storage';
import type {
    AkadType,
    DonationStatus,
    ProgramDetail,
    PublicDonationReceipt,
    TransparencyLedgerSummary,
} from '@/types/waqaf';

interface AdminDashboardProps extends SharedAdminAuthProps {
    programs?: ProgramDetail[];
    disbursements?: DisbursementRecord[];
    receipts?: PublicDonationReceipt[];
    ledger?: TransparencyLedgerSummary;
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
type DashboardViewState = 'ready' | 'loading' | 'empty' | 'error';
type ChartPeriod = '30d' | '12m';
type ChartStyle = 'area' | 'bar';
type ProgramSortBy = 'prioritas' | 'terbesar' | 'hampir-tercapai';

const DAILY_30D_SERIES = [
    { label: '10 Okt', wakaf: 12_000_000, infaq: 3_000_000, salur: 5_000_000 },
    { label: '14 Okt', wakaf: 18_000_000, infaq: 4_500_000, salur: 8_000_000 },
    { label: '18 Okt', wakaf: 15_000_000, infaq: 3_500_000, salur: 6_000_000 },
    { label: '22 Okt', wakaf: 22_000_000, infaq: 6_000_000, salur: 12_000_000 },
    { label: '26 Okt', wakaf: 19_000_000, infaq: 5_000_000, salur: 9_000_000 },
    { label: '30 Okt', wakaf: 28_000_000, infaq: 7_000_000, salur: 15_000_000 },
    { label: '03 Nov', wakaf: 25_000_000, infaq: 6_000_000, salur: 12_000_000 },
    { label: '08 Nov', wakaf: 35_000_000, infaq: 8_000_000, salur: 18_000_000 },
];

const MONTHLY_12M_SERIES = [
    { label: 'Des', wakaf: 45_000_000, infaq: 12_000_000, salur: 20_000_000 },
    { label: 'Jan', wakaf: 55_000_000, infaq: 15_000_000, salur: 25_000_000 },
    { label: 'Feb', wakaf: 65_000_000, infaq: 18_000_000, salur: 28_000_000 },
    { label: 'Mar', wakaf: 75_000_000, infaq: 20_000_000, salur: 30_000_000 },
    { label: 'Apr', wakaf: 80_000_000, infaq: 22_000_000, salur: 32_000_000 },
    { label: 'Mei', wakaf: 85_000_000, infaq: 25_000_000, salur: 33_000_000 },
];

const CHANNEL_PIE_COLORS = ['#286119', '#1D4E8F', '#D9A334'];

export default function AdminDashboardPage() {
    const page = usePage<AdminDashboardProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(
        user?.is_read_only ?? page.props.auth?.is_read_only,
    );
    const allowedModules =
        user?.allowed_modules ?? page.props.auth?.allowed_modules ?? [];

    const [viewState, setViewState] = useState<DashboardViewState>('ready');
    const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('30d');
    const [chartStyle, setChartStyle] = useState<ChartStyle>('area');

    const [programs] = useState<ProgramDetail[]>(
        () => page.props.programs ?? getAdminPrograms(),
    );
    const [disbursements] = useState<DisbursementRecord[]>(
        () => page.props.disbursements ?? getAdminDisbursements(),
    );
    const [receipts, setReceipts] = useState<PublicDonationReceipt[]>(
        () => page.props.receipts ?? getAllMockDonations(),
    );

    // High-scale pagination & search for Dashboard Programs Table
    const [progSearch, setProgSearch] = useState('');
    const [progSort, setProgSort] = useState<ProgramSortBy>('prioritas');
    const [progPage, setProgPage] = useState(1);
    const [progPageSize, setProgPageSize] = useState(5);

    // High-scale pagination for Dashboard Verification Queue
    const [txPage, setTxPage] = useState(1);
    const txPageSize = 5;

    // Quick Edit Receipt Modal
    const [editingReceipt, setEditingReceipt] =
        useState<PublicDonationReceipt | null>(null);
    const [editDonorName, setEditDonorName] = useState('');
    const [editOnBehalfOf, setEditOnBehalfOf] = useState('');
    const [editAmountRaw, setEditAmountRaw] = useState('');
    const [editAkadType, setEditAkadType] = useState<AkadType>('wakaf');
    const [editStatus, setEditStatus] = useState<DonationStatus>('paid');

    const ledger = page.props.ledger ?? MOCK_TRANSPARENCY_LEDGER;
    const totalDisbursed = useMemo(
        () => disbursements.reduce((sum, item) => sum + item.amount, 0),
        [disbursements],
    );
    const availableBalance = Math.max(
        0,
        ledger.totalCollected - totalDisbursed,
    );
    const pendingReceipts = receipts.filter(
        (item) => item.status === 'pending',
    );

    const channelBreakdown = useMemo(() => {
        const counts = {
            QRIS: 0,
            'Virtual Account': 0,
            'Setoran Tunai': 0,
        };
        for (const r of receipts) {
            if (r.paymentChannelCode === 'qris') {
                counts.QRIS += r.baseAmount;
            } else if (r.paymentChannelCode.startsWith('va_')) {
                counts['Virtual Account'] += r.baseAmount;
            } else {
                counts['Setoran Tunai'] += r.baseAmount;
            }
        }
        return [
            {
                name: 'QRIS Otomatis',
                value: counts.QRIS,
            },
            {
                name: 'Virtual Account Bank',
                value: counts['Virtual Account'],
            },
            {
                name: 'Setoran Tunai Sekretariat',
                value: counts['Setoran Tunai'],
            },
        ];
    }, [receipts]);

    const sortedFilteredPrograms = useMemo(() => {
        const q = progSearch.trim().toLowerCase();
        const filtered = programs.filter((p) => {
            if (!q) {
                return true;
            }
            return (
                p.title.toLowerCase().includes(q) ||
                p.categoryName.toLowerCase().includes(q) ||
                p.beneficiaryUnit.toLowerCase().includes(q)
            );
        });

        return [...filtered].sort((a, b) => {
            if (progSort === 'terbesar') {
                return b.collectedAmount - a.collectedAmount;
            }
            if (progSort === 'hampir-tercapai') {
                const pctA = calculateProgressPercent(
                    a.collectedAmount,
                    a.targetAmount,
                );
                const pctB = calculateProgressPercent(
                    b.collectedAmount,
                    b.targetAmount,
                );
                return pctB - pctA;
            }
            if (a.isUrgent !== b.isUrgent) {
                return a.isUrgent ? -1 : 1;
            }
            return b.collectedAmount - a.collectedAmount;
        });
    }, [programs, progSearch, progSort]);

    const pagedPrograms = useMemo(
        () => paginateItems(sortedFilteredPrograms, progPage, progPageSize),
        [sortedFilteredPrograms, progPage, progPageSize],
    );

    const pagedReceipts = useMemo(
        () => paginateItems(receipts, txPage, txPageSize),
        [receipts, txPage],
    );

    const handleApproveDonation = (publicCode: string, invoiceNo: string) => {
        if (isReadOnly) {
            toast.error('Akun Auditor hanya memiliki akses baca (read-only).');
            return;
        }
        updateMockDonationStatus(publicCode, 'paid');
        setReceipts((prev) =>
            prev.map((item) =>
                item.publicCode === publicCode
                    ? {
                          ...item,
                          status: 'paid',
                          paidAtIso: new Date().toISOString(),
                      }
                    : item,
            ),
        );
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Ringkasan & Laporan',
            action: `Memverifikasi lunas transaksi ${invoiceNo} langsung dari Dashboard.`,
        });
        void sendAdminJson<{ receipt?: PublicDonationReceipt }>(
            `/admin/donasi/${encodeURIComponent(publicCode)}/status`,
            'PATCH',
            { status: 'paid' },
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
            `Transaksi ${invoiceNo} berhasil diverifikasi menjadi Lunas.`,
        );
    };

    const openEditReceipt = (item: PublicDonationReceipt) => {
        setEditingReceipt(item);
        setEditDonorName(item.donorDisplayName);
        setEditOnBehalfOf(item.onBehalfOf ?? '');
        setEditAmountRaw(formatNumberId(item.baseAmount));
        setEditAkadType(item.akadType);
        setEditStatus(item.status);
    };

    const handleSaveReceiptEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editingReceipt || isReadOnly) {
            return;
        }
        const parsedAmount = parseDigitsToNumber(editAmountRaw);
        if (parsedAmount < 10_000) {
            toast.error('Nominal donasi minimal Rp 10.000.');
            return;
        }
        const targetCode = editingReceipt.publicCode;
        const cleanDonor = editDonorName.trim() || 'Hamba Allah';
        const cleanBehalf = editOnBehalfOf.trim() || undefined;

        updateMockDonationDetails(targetCode, {
            donorDisplayName: cleanDonor,
            onBehalfOf: cleanBehalf,
            baseAmount: parsedAmount,
            akadType: editAkadType,
            status: editStatus,
        });
        setReceipts((prev) =>
            prev.map((item) =>
                item.publicCode === targetCode
                    ? {
                          ...item,
                          donorDisplayName: cleanDonor,
                          onBehalfOf: cleanBehalf,
                          baseAmount: parsedAmount,
                          totalAmount: parsedAmount,
                          akadType: editAkadType,
                          status: editStatus,
                      }
                    : item,
            ),
        );
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Ringkasan & Laporan',
            action: `Memperbarui data transaksi ${editingReceipt.invoiceNo} (${cleanDonor}, ${formatRupiah(parsedAmount)}).`,
        });
        void sendAdminJson<{ receipt?: PublicDonationReceipt }>(
            `/admin/donasi/${encodeURIComponent(targetCode)}`,
            'PUT',
            {
                donor_name: cleanDonor,
                on_behalf_of: cleanBehalf ?? null,
                base_amount: parsedAmount,
                akad_type: editAkadType,
                status: editStatus,
            },
        ).then((res) => {
            if (res?.receipt) {
                setReceipts((prev) =>
                    prev.map((item) =>
                        item.publicCode === targetCode ? res.receipt! : item,
                    ),
                );
            }
        });
        setEditingReceipt(null);
        toast.success(
            `Perubahan transaksi ${editingReceipt.invoiceNo} berhasil disimpan.`,
        );
    };

    const handleDeleteReceipt = (item: PublicDonationReceipt) => {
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
            module: 'Ringkasan & Laporan',
            action: `Menghapus entri transaksi ${item.invoiceNo}.`,
        });
        void sendAdminJson(
            `/admin/donasi/${encodeURIComponent(item.publicCode)}`,
            'DELETE',
        );
        toast.success(`Transaksi ${item.invoiceNo} dihapus dari daftar.`);
    };

    const activeChartData =
        chartPeriod === '30d' ? DAILY_30D_SERIES : MONTHLY_12M_SERIES;

    return (
        <>
            <Head title="Ringkasan & Laporan - Badan Wakaf Al-Fikri" />

            {/* Top Page Header + Export & State Switcher */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Ringkasan Operasional, Analitik & Buku Besar
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Selamat bertugas,{' '}
                        <strong className="font-semibold text-[#10325E]">
                            {user?.name}
                        </strong>{' '}
                        ({user?.role_label}). Pantau tren penghimpunan,
                        verifikasi setoran, dan unduh laporan resmi.
                    </p>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            exportExecutiveLedgerReport(
                                ledger,
                                disbursements,
                                receipts,
                                'xls',
                            );
                            toast.success(
                                'Laporan Buku Besar (.xls) berhasil diunduh.',
                            );
                        }}
                        data-test="btn-export-executive-xls"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#286119] px-3.5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                    >
                        <FileSpreadsheetIcon className="size-3.5" />
                        <span>Export Buku Besar (.xls)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            exportDonationsReport(receipts, 'xls');
                            toast.success(
                                'Laporan Donasi (.xls) berhasil diunduh.',
                            );
                        }}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                    >
                        <DownloadIcon className="size-3.5 text-[#286119]" />
                        <span>Donasi (.xls)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            exportDisbursementsReport(disbursements, 'xls');
                            toast.success(
                                'Laporan Penyaluran (.xls) berhasil diunduh.',
                            );
                        }}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                    >
                        <DownloadIcon className="size-3.5 text-[#286119]" />
                        <span>Penyaluran (.xls)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                    >
                        <PrinterIcon className="size-3.5 text-[#10325E]" />
                        <span>Cetak PDF</span>
                    </button>

                    {/* 4-State Switcher */}
                    <div
                        role="group"
                        aria-label="Simulasi state halaman dashboard"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
                    >
                        {(
                            [
                                { id: 'ready', label: 'Data Aktif' },
                                { id: 'loading', label: 'Loading' },
                                { id: 'empty', label: 'Kosong' },
                                { id: 'error', label: 'Error' },
                            ] as const
                        ).map((st) => (
                            <button
                                key={st.id}
                                type="button"
                                onClick={() => setViewState(st.id)}
                                className={cn(
                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                    viewState === st.id
                                        ? 'bg-[#286119] text-white'
                                        : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                                )}
                            >
                                {st.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* STATE 1: LOADING */}
            {viewState === 'loading' && (
                <section
                    aria-label="Memuat data buku besar yayasan"
                    className="mt-6 space-y-6"
                >
                    <p className="text-xs font-semibold text-slate-500">
                        Sedang memuat ringkasan buku besar wakaf, grafik
                        analitik, dan antrean transaksi...
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((idx) => (
                            <div
                                key={idx}
                                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                            >
                                <div className="h-3 w-28 rounded bg-slate-200" />
                                <div className="mt-4 h-7 w-40 rounded bg-slate-200" />
                                <div className="mt-3 h-2.5 w-24 rounded bg-slate-100" />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* STATE 2: ERROR */}
            {viewState === 'error' && (
                <section
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-200 bg-white p-8 text-center"
                >
                    <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                        <AlertCircleIcon className="size-6" />
                    </div>
                    <h2 className="font-display mt-4 text-lg font-bold text-[#10325E]">
                        Gagal Memuat Sinkronisasi Buku Besar & Gateway
                        Pembayaran
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
                        Koneksi ke layanan rekapitulasi transaksi terputus
                        sementara. Muat ulang data untuk melanjutkan
                        pemeriksaan.
                    </p>
                    <div className="mt-5 flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => setViewState('ready')}
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            <RefreshCwIcon className="size-4" />
                            <span>Muat Ulang Data Buku Besar</span>
                        </button>
                    </div>
                </section>
            )}

            {/* STATE 3: EMPTY */}
            {viewState === 'empty' && (
                <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <h2 className="font-display text-lg font-bold text-[#10325E]">
                        Belum Ada Transaksi & Program pada Periode Ini
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
                        Buku besar periode baru masih kosong. Mulai dengan
                        menerbitkan program wakaf/infaq pertama atau mencatat
                        setoran offline.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/admin/program"
                            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            Buka Manajemen Program
                        </Link>
                        <button
                            type="button"
                            onClick={() => setViewState('ready')}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#10325E] hover:bg-[#F2F9EC]"
                        >
                            Tampilkan Data Aktif Yayasan
                        </button>
                    </div>
                </section>
            )}

            {/* STATE 4: READY */}
            {viewState === 'ready' && (
                <>
                    {/* 4 Summary KPI Stat Cards with Soft-Green Hover */}
                    <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]">
                            <dt className="text-xs font-medium text-slate-500">
                                Total Dana Terhimpun
                            </dt>
                            <dd className="font-display mt-2 text-2xl font-extrabold text-[#10325E] tabular-nums transition-colors group-hover:text-[#286119]">
                                {formatCompactRupiah(ledger.totalCollected)}
                            </dd>
                            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                                Terverifikasi:{' '}
                                <strong className="text-[#286119]">
                                    {formatCompactRupiah(ledger.totalCollected)}
                                </strong>{' '}
                                (
                                {formatNumberId(
                                    receipts.filter((r) => r.status === 'paid')
                                        .length,
                                )}{' '}
                                lunas)
                            </p>
                        </div>

                        <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]">
                            <dt className="text-xs font-medium text-slate-500">
                                Total Telah Disalurkan
                            </dt>
                            <dd className="font-display mt-2 text-2xl font-extrabold text-[#286119] tabular-nums">
                                {formatCompactRupiah(totalDisbursed)}
                            </dd>
                            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                                {disbursements.length} pencairan BAST/LPJ
                                terverifikasi
                            </p>
                        </div>

                        <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]">
                            <dt className="text-xs font-medium text-slate-500">
                                Saldo Kas Dikelola
                            </dt>
                            <dd className="font-display mt-2 text-2xl font-extrabold text-[#10325E] tabular-nums transition-colors group-hover:text-[#286119]">
                                {formatCompactRupiah(availableBalance)}
                            </dd>
                            <p className="mt-1.5 text-xs text-slate-500">
                                Terpisah pos Wakaf & Infaq
                            </p>
                        </div>

                        <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]">
                            <dt className="text-xs font-medium text-slate-500">
                                Antrean Menunggu Verifikasi
                            </dt>
                            <dd className="font-display mt-2 text-2xl font-extrabold text-amber-700 tabular-nums">
                                {pendingReceipts.length} tagihan
                            </dd>
                            <p className="mt-1.5 text-xs text-slate-500">
                                QRIS / VA & konfirmasi manual
                            </p>
                        </div>
                    </dl>

                    {/* Interactive Visualizations Row (Flush Bottom Alignment, No Empty Gap) */}
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left (8 cols): Recharts Time-Series Chart Anchored Flush to Bottom */}
                        <section
                            aria-labelledby="heading-grafik-tren"
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 pb-3 lg:col-span-8"
                        >
                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                                    <div>
                                        <h2
                                            id="heading-grafik-tren"
                                            className="font-display text-lg font-bold text-[#10325E]"
                                        >
                                            Tren Penghimpunan Wakaf, Infaq &
                                            Penyaluran Dana
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Time-series agregat per periode
                                            (tetap ringkas walaupun terdapat
                                            ribuan transaksi)
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setChartPeriod('30d')
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                                    chartPeriod === '30d'
                                                        ? 'bg-[#286119] text-white'
                                                        : 'text-slate-600 hover:text-[#10325E]',
                                                )}
                                            >
                                                30 Hari
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setChartPeriod('12m')
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                                    chartPeriod === '12m'
                                                        ? 'bg-[#286119] text-white'
                                                        : 'text-slate-600 hover:text-[#10325E]',
                                                )}
                                            >
                                                6 Bulan
                                            </button>
                                        </div>

                                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setChartStyle('area')
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                                    chartStyle === 'area'
                                                        ? 'bg-[#10325E] text-white'
                                                        : 'text-slate-600 hover:text-[#10325E]',
                                                )}
                                            >
                                                Area
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setChartStyle('bar')
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                                    chartStyle === 'bar'
                                                        ? 'bg-[#10325E] text-white'
                                                        : 'text-slate-600 hover:text-[#10325E]',
                                                )}
                                            >
                                                Batang
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#10325E]">
                                        <span className="size-2.5 rounded-sm bg-[#286119]" />
                                        Wakaf Masuk
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#10325E]">
                                        <span className="size-2.5 rounded-sm bg-[#1D4E8F]" />
                                        Infaq Masuk
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#10325E]">
                                        <span className="size-2.5 rounded-sm bg-[#D9A334]" />
                                        Realisasi Penyaluran
                                    </span>
                                </div>
                            </div>

                            {/* Chart Container Flush to Card Bottom */}
                            <div className="mt-3 h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    {chartStyle === 'area' ? (
                                        <AreaChart
                                            data={activeChartData}
                                            margin={{
                                                top: 8,
                                                right: 12,
                                                left: 0,
                                                bottom: 0,
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#E2E8F0"
                                            />
                                            <XAxis
                                                dataKey="label"
                                                tick={{
                                                    fontSize: 11,
                                                    fill: '#64748B',
                                                }}
                                            />
                                            <YAxis
                                                tickFormatter={(val: number) =>
                                                    `${Math.round(val / 1_000_000)}Jt`
                                                }
                                                tick={{
                                                    fontSize: 11,
                                                    fill: '#64748B',
                                                }}
                                                width={44}
                                            />
                                            <Tooltip
                                                formatter={(value) =>
                                                    formatRupiah(
                                                        Number(value ?? 0),
                                                    )
                                                }
                                                contentStyle={{
                                                    borderRadius: '12px',
                                                    borderColor: '#CBD4DF',
                                                    fontSize: '12px',
                                                }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="wakaf"
                                                name="Wakaf Masuk"
                                                stroke="#286119"
                                                fill="#E1F1D2"
                                                strokeWidth={2.5}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="infaq"
                                                name="Infaq Masuk"
                                                stroke="#1D4E8F"
                                                fill="#EEF4FB"
                                                strokeWidth={2}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="salur"
                                                name="Penyaluran"
                                                stroke="#D9A334"
                                                fill="#FEF3C7"
                                                strokeWidth={2}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                        </AreaChart>
                                    ) : (
                                        <BarChart
                                            data={activeChartData}
                                            margin={{
                                                top: 8,
                                                right: 12,
                                                left: 0,
                                                bottom: 0,
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#E2E8F0"
                                            />
                                            <XAxis
                                                dataKey="label"
                                                tick={{
                                                    fontSize: 11,
                                                    fill: '#64748B',
                                                }}
                                            />
                                            <YAxis
                                                tickFormatter={(val: number) =>
                                                    `${Math.round(val / 1_000_000)}Jt`
                                                }
                                                tick={{
                                                    fontSize: 11,
                                                    fill: '#64748B',
                                                }}
                                                width={44}
                                            />
                                            <Tooltip
                                                formatter={(value) =>
                                                    formatRupiah(
                                                        Number(value ?? 0),
                                                    )
                                                }
                                                contentStyle={{
                                                    borderRadius: '12px',
                                                    borderColor: '#CBD4DF',
                                                    fontSize: '12px',
                                                }}
                                            />
                                            <Bar
                                                dataKey="wakaf"
                                                name="Wakaf Masuk"
                                                fill="#286119"
                                                radius={[4, 4, 0, 0]}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                            <Bar
                                                dataKey="infaq"
                                                name="Infaq Masuk"
                                                fill="#1D4E8F"
                                                radius={[4, 4, 0, 0]}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                            <Bar
                                                dataKey="salur"
                                                name="Penyaluran"
                                                fill="#D9A334"
                                                radius={[4, 4, 0, 0]}
                                                isAnimationActive={true}
                                                animationDuration={800}
                                                animationEasing="ease-out"
                                            />
                                        </BarChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </section>

                        {/* Right (4 cols): Payment Channel PieChart Matched in Height */}
                        <section
                            aria-labelledby="heading-komposisi-kanal"
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4"
                        >
                            <div className="border-b border-slate-100 pb-3.5">
                                <h2
                                    id="heading-komposisi-kanal"
                                    className="font-display text-lg font-bold text-[#10325E]"
                                >
                                    Proporsi Kanal Pembayaran
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Distribusi penerimaan QRIS, Virtual Account,
                                    dan Setoran Tunai
                                </p>
                            </div>

                            <div className="my-auto h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={channelBreakdown}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={46}
                                            outerRadius={74}
                                            paddingAngle={3}
                                            isAnimationActive={true}
                                            animationDuration={800}
                                        >
                                            {channelBreakdown.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={
                                                            CHANNEL_PIE_COLORS[
                                                                index %
                                                                    CHANNEL_PIE_COLORS.length
                                                            ]
                                                        }
                                                    />
                                                ),
                                            )}
                                        </Pie>
                                        <Tooltip
                                            formatter={(val) =>
                                                formatRupiah(Number(val ?? 0))
                                            }
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <ul className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                                {channelBreakdown.map((ch, idx) => (
                                    <li
                                        key={ch.name}
                                        className="flex items-center justify-between"
                                    >
                                        <span className="inline-flex items-center gap-2 text-slate-600">
                                            <span
                                                className="size-2.5 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        CHANNEL_PIE_COLORS[idx],
                                                }}
                                            />
                                            {ch.name}
                                        </span>
                                        <strong className="text-[#10325E] tabular-nums">
                                            {formatCompactRupiah(ch.value)}
                                        </strong>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    {/* Two-Column Operational Workspace: Paginated Verification Queue + Fund Ledger */}
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left (7 cols): Paginated Verification & Recent Donations */}
                        <section
                            aria-labelledby="heading-antrean-donasi"
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7"
                        >
                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                                    <div>
                                        <h2
                                            id="heading-antrean-donasi"
                                            className="font-display text-lg font-bold text-[#10325E]"
                                        >
                                            Transaksi Terbaru & Antrean
                                            Verifikasi ({receipts.length})
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            {isReadOnly
                                                ? 'Mode Audit: menampilkan rincian transaksi tanpa aksi ubah.'
                                                : 'Setujui pembayaran masuk, edit data wakif, atau hapus entri.'}
                                        </p>
                                    </div>

                                    {allowedModules.includes('donations') && (
                                        <Link
                                            href="/admin/donasi"
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#286119] hover:underline"
                                        >
                                            <span>Kelola Semua Donasi</span>
                                            <ArrowRightIcon className="size-3.5" />
                                        </Link>
                                    )}
                                </div>

                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                                                <th className="py-2.5 pr-3">
                                                    Invoice & Wakif
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Program & Akad
                                                </th>
                                                <th className="px-3 py-2.5 text-right">
                                                    Nominal Pokok
                                                </th>
                                                <th className="py-2.5 pl-3 text-right">
                                                    Status & Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {pagedReceipts.map((item) => (
                                                <tr
                                                    key={item.publicCode}
                                                    className="transition-colors hover:bg-[#F2F9EC]/60"
                                                >
                                                    <td className="py-3 pr-3 align-top">
                                                        <Link
                                                            href={`/donasi/${item.publicCode}`}
                                                            className="font-display font-bold text-[#10325E] tabular-nums hover:text-[#286119] hover:underline"
                                                        >
                                                            {item.invoiceNo}
                                                        </Link>
                                                        <p className="mt-0.5 text-xs text-slate-500">
                                                            {
                                                                item.donorDisplayName
                                                            }
                                                        </p>
                                                    </td>
                                                    <td className="px-3 py-3 align-top">
                                                        <p className="line-clamp-1 font-semibold text-[#10325E]">
                                                            {item.programTitle}
                                                        </p>
                                                        <span className="mt-0.5 inline-block rounded bg-[#F2F9EC] px-2 py-0.5 text-[11px] font-semibold text-[#286119] uppercase">
                                                            {item.akadType} (
                                                            {item.paymentChannelCode.toUpperCase()}
                                                            )
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3 text-right align-top font-bold text-[#10325E] tabular-nums">
                                                        {formatRupiah(
                                                            item.baseAmount,
                                                        )}
                                                    </td>
                                                    <td className="py-3 pl-3 text-right align-top">
                                                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                            {item.status ===
                                                            'paid' ? (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-[#F2F9EC] px-2 py-1 text-xs font-semibold text-[#286119]">
                                                                    <CheckCircle2Icon className="size-3.5" />
                                                                    <span>
                                                                        Lunas
                                                                    </span>
                                                                </span>
                                                            ) : item.status ===
                                                                  'pending' &&
                                                              !isReadOnly &&
                                                              allowedModules.includes(
                                                                  'donations',
                                                              ) ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleApproveDonation(
                                                                            item.publicCode,
                                                                            item.invoiceNo,
                                                                        )
                                                                    }
                                                                    data-test={`approve-${item.publicCode}`}
                                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#286119] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                                                >
                                                                    <CheckCircle2Icon className="size-3.5" />
                                                                    <span>
                                                                        Setujui
                                                                    </span>
                                                                </button>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
                                                                    <ClockIcon className="size-3.5" />
                                                                    <span>
                                                                        Menunggu
                                                                    </span>
                                                                </span>
                                                            )}

                                                            {!isReadOnly &&
                                                                allowedModules.includes(
                                                                    'donations',
                                                                ) && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                openEditReceipt(
                                                                                    item,
                                                                                )
                                                                            }
                                                                            title="Edit transaksi"
                                                                            aria-label={`Edit transaksi ${item.invoiceNo}`}
                                                                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                                                                        >
                                                                            <PencilIcon className="size-3.5" />
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleDeleteReceipt(
                                                                                    item,
                                                                                )
                                                                            }
                                                                            title="Hapus transaksi"
                                                                            aria-label={`Hapus transaksi ${item.invoiceNo}`}
                                                                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 transition hover:border-red-300 hover:bg-red-50"
                                                                        >
                                                                            <Trash2Icon className="size-3.5" />
                                                                        </button>
                                                                    </>
                                                                )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {receipts.length > txPageSize && (
                                <DataPagination
                                    currentPage={txPage}
                                    totalItems={receipts.length}
                                    pageSize={txPageSize}
                                    onPageChange={setTxPage}
                                    itemLabel="transaksi"
                                />
                            )}
                        </section>

                        {/* Right (5 cols): Fund Separation Ledger */}
                        <section
                            aria-labelledby="heading-buku-besar-pos"
                            className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
                        >
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                                <div>
                                    <h2
                                        id="heading-buku-besar-pos"
                                        className="font-display text-lg font-bold text-[#10325E]"
                                    >
                                        Buku Besar Pemisahan Pos Dana
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Saldo tersedia per pos akad untuk
                                        validasi penyaluran
                                    </p>
                                </div>
                                {allowedModules.includes('distributions') && (
                                    <Link
                                        href="/admin/penyaluran"
                                        className="text-xs font-bold text-[#286119] hover:underline"
                                    >
                                        Kelola Salur
                                    </Link>
                                )}
                            </div>

                            <div className="mt-4 space-y-4">
                                {ledger.fundsComparison.map((fund) => {
                                    const remaining = Math.max(
                                        0,
                                        fund.collectedAmount -
                                            fund.disbursedAmount,
                                    );
                                    const pct = calculateProgressPercent(
                                        fund.disbursedAmount,
                                        fund.collectedAmount,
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
                                                <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 text-xs font-bold text-[#286119] tabular-nums transition-colors group-hover:bg-white">
                                                    Saldo:{' '}
                                                    {formatCompactRupiah(
                                                        remaining,
                                                    )}
                                                </span>
                                            </div>

                                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                                {fund.principleNote}
                                            </p>

                                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 transition-colors group-hover:bg-white">
                                                <div
                                                    className="h-full rounded-full bg-[#3D7C20]"
                                                    style={{
                                                        width: `${pct}%`,
                                                    }}
                                                />
                                            </div>

                                            <div className="mt-2.5 flex justify-between text-xs">
                                                <span className="text-slate-500">
                                                    Masuk:{' '}
                                                    <strong className="text-[#10325E] tabular-nums">
                                                        {formatRupiah(
                                                            fund.collectedAmount,
                                                        )}
                                                    </strong>
                                                </span>
                                                <span className="text-slate-500">
                                                    Keluar:{' '}
                                                    <strong className="text-[#286119] tabular-nums">
                                                        {formatRupiah(
                                                            fund.disbursedAmount,
                                                        )}
                                                    </strong>
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </div>

                    {/* High-Scale Paginated & Sortable Program Performance Table (Scales to 1,000+ Programs) */}
                    <section
                        aria-labelledby="heading-ringkasan-program"
                        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"
                    >
                        <div className="border-b border-slate-100 pb-4">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div>
                                    <h2
                                        id="heading-ringkasan-program"
                                        className="font-display text-lg font-bold text-[#10325E]"
                                    >
                                        Peringkat & Capaian Program Wakaf /
                                        Infaq ({sortedFilteredPrograms.length}{' '}
                                        dari {programs.length} Program)
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Tabel berpaginasi untuk memantau ratusan
                                        hingga ribuan program tanpa membebani
                                        layar
                                    </p>
                                </div>

                                {allowedModules.includes('programs') && (
                                    <Link
                                        href="/admin/program"
                                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#286119] px-3.5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                    >
                                        <span>Kelola Semua Program</span>
                                        <ArrowRightIcon className="size-3.5" />
                                    </Link>
                                )}
                            </div>

                            {/* Dedicated Search, Sort, and Export Controls Row (Never Wraps CTA Down) */}
                            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="relative">
                                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="search"
                                            value={progSearch}
                                            onChange={(e) => {
                                                setProgSearch(e.target.value);
                                                setProgPage(1);
                                            }}
                                            placeholder="Cari program..."
                                            aria-label="Cari program di ringkasan"
                                            className="h-9 w-48 rounded-xl border border-slate-200 bg-[#F8FAFC] pr-3 pl-8 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden"
                                        />
                                    </div>

                                    <div className="w-56">
                                        <SearchableSelect
                                            value={progSort}
                                            onChange={(val) => {
                                                setProgSort(
                                                    val as ProgramSortBy,
                                                );
                                                setProgPage(1);
                                            }}
                                            options={[
                                                {
                                                    value: 'prioritas',
                                                    label: 'Urutan: Prioritas Mendesak',
                                                },
                                                {
                                                    value: 'terbesar',
                                                    label: 'Urutan: Dana Terbesar',
                                                },
                                                {
                                                    value: 'hampir-tercapai',
                                                    label: 'Urutan: Hampir Tercapai (%)',
                                                },
                                            ]}
                                            searchPlaceholder="Cari urutan..."
                                            aria-label="Urutkan program"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        exportProgramsReport(
                                            sortedFilteredPrograms,
                                            'xls',
                                        );
                                        toast.success(
                                            'Rekap Program (.xls) berhasil diunduh.',
                                        );
                                    }}
                                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                                >
                                    <FileSpreadsheetIcon className="size-3.5 text-[#286119]" />
                                    <span>Export Program (.xls)</span>
                                </button>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                                        <th className="py-2.5 pr-3">
                                            Program & Unit Penerima
                                        </th>
                                        <th className="px-3 py-2.5">
                                            Kategori & Akad
                                        </th>
                                        <th className="px-3 py-2.5 text-right">
                                            Terkumpul / Target
                                        </th>
                                        <th className="w-44 px-3 py-2.5">
                                            Progres Capaian
                                        </th>
                                        <th className="py-2.5 pl-3 text-right">
                                            Partisipasi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pagedPrograms.map((prog) => {
                                        const pct = calculateProgressPercent(
                                            prog.collectedAmount,
                                            prog.targetAmount,
                                        );

                                        return (
                                            <tr
                                                key={prog.id}
                                                className="transition-colors hover:bg-[#F2F9EC]/60"
                                            >
                                                <td className="py-3 pr-3 align-top">
                                                    <div className="flex items-center gap-2">
                                                        <Link
                                                            href={`/program/${prog.slug}`}
                                                            className="font-display font-bold text-[#10325E] hover:text-[#286119] hover:underline"
                                                        >
                                                            {prog.title}
                                                        </Link>
                                                        {prog.isUrgent && (
                                                            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                                                Mendesak
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {prog.beneficiaryUnit}
                                                    </p>
                                                </td>
                                                <td className="px-3 py-3 align-top">
                                                    <span className="inline-block rounded bg-[#F2F9EC] px-2 py-0.5 text-[11px] font-bold text-[#286119] uppercase">
                                                        {prog.akadType}
                                                    </span>
                                                    <p className="mt-0.5 text-xs text-slate-600">
                                                        {prog.categoryName}
                                                    </p>
                                                </td>
                                                <td className="px-3 py-3 text-right align-top tabular-nums">
                                                    <p className="font-display font-bold text-[#10325E]">
                                                        {formatRupiah(
                                                            prog.collectedAmount,
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        Target:{' '}
                                                        {prog.targetAmount
                                                            ? formatCompactRupiah(
                                                                  prog.targetAmount,
                                                              )
                                                            : 'Terbuka'}
                                                    </p>
                                                </td>
                                                <td className="px-3 py-3 align-middle">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                                                            <div
                                                                className="h-full rounded-full bg-[#3D7C20]"
                                                                style={{
                                                                    width: `${pct}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="w-9 text-right text-xs font-bold text-[#286119] tabular-nums">
                                                            {pct}%
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3 pl-3 text-right align-top font-semibold text-[#10325E] tabular-nums">
                                                    {formatNumberId(
                                                        prog.donorCount,
                                                    )}{' '}
                                                    wakif
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <DataPagination
                            currentPage={progPage}
                            totalItems={sortedFilteredPrograms.length}
                            pageSize={progPageSize}
                            pageSizeOptions={[5, 10, 25, 50]}
                            onPageChange={setProgPage}
                            onPageSizeChange={setProgPageSize}
                            itemLabel="program"
                        />
                    </section>
                </>
            )}

            {/* Quick Edit Donation Dialog */}
            <Dialog
                open={editingReceipt !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingReceipt(null);
                    }
                }}
            >
                <DialogContent className="waqaf-public max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-[#0F1F33]">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            Edit Data Transaksi {editingReceipt?.invoiceNo}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Perbarui nama wakif, atas nama sertifikat, nominal,
                            atau status pelunasan.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSaveReceiptEdit}
                        className="mt-3 space-y-4"
                    >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="dash-edit-donor"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nama Wakif / Donatur
                                </label>
                                <input
                                    id="dash-edit-donor"
                                    type="text"
                                    required
                                    value={editDonorName}
                                    onChange={(e) =>
                                        setEditDonorName(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="dash-edit-behalf"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Wakaf Atas Nama (Opsional)
                                </label>
                                <input
                                    id="dash-edit-behalf"
                                    type="text"
                                    value={editOnBehalfOf}
                                    onChange={(e) =>
                                        setEditOnBehalfOf(e.target.value)
                                    }
                                    placeholder="Contoh: Almarhum H. Abdullah"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="dash-edit-amount"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nominal Pokok (Rp)
                                </label>
                                <input
                                    id="dash-edit-amount"
                                    type="text"
                                    inputMode="numeric"
                                    value={editAmountRaw}
                                    onChange={(e) => {
                                        const num = parseDigitsToNumber(
                                            e.target.value,
                                        );
                                        setEditAmountRaw(
                                            num > 0 ? formatNumberId(num) : '',
                                        );
                                    }}
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-[#10325E] tabular-nums focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="dash-edit-akad"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Jenis Akad
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={editAkadType}
                                        onChange={(val) =>
                                            setEditAkadType(val as AkadType)
                                        }
                                        options={[
                                            { value: 'wakaf', label: 'Wakaf' },
                                            { value: 'infaq', label: 'Infaq' },
                                        ]}
                                        searchPlaceholder="Cari akad..."
                                        aria-label="Jenis akad"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="dash-edit-status"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Status Transaksi
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={editStatus}
                                        onChange={(val) =>
                                            setEditStatus(val as DonationStatus)
                                        }
                                        options={[
                                            {
                                                value: 'paid',
                                                label: 'Lunas (Paid)',
                                            },
                                            {
                                                value: 'pending',
                                                label: 'Menunggu (Pending)',
                                            },
                                            {
                                                value: 'expired',
                                                label: 'Kedaluwarsa',
                                            },
                                        ]}
                                        searchPlaceholder="Cari status..."
                                        aria-label="Status transaksi"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="dash-edit-status"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Status Transaksi
                                </label>
                                <select
                                    id="dash-edit-status"
                                    value={editStatus}
                                    onChange={(e) =>
                                        setEditStatus(
                                            e.target.value as DonationStatus,
                                        )
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#10325E]"
                                >
                                    <option value="paid">Lunas (Paid)</option>
                                    <option value="pending">
                                        Menunggu (Pending)
                                    </option>
                                    <option value="expired">Kedaluwarsa</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setEditingReceipt(null)}
                                className="h-10 cursor-pointer rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="h-10 cursor-pointer rounded-xl bg-[#286119] px-5 text-xs font-bold text-white hover:bg-[#1F4D13]"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

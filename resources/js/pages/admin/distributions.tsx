import { Head, usePage } from '@inertiajs/react';
import {
    FileSpreadsheetIcon,
    ImageIcon,
    LayoutGridIcon,
    ListIcon,
    PencilIcon,
    PlusCircleIcon,
    SearchIcon,
    Trash2Icon,
    UploadIcon,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { PROGRAM_CATEGORIES } from '@/data/mock-waqaf';
import {
    DataPagination,
    paginateItems,
    rankTopBuckets,
} from '@/components/waqaf/data-pagination';
import {
    createProofImageDataUri,
    MOCK_TRANSPARENCY_LEDGER,
} from '@/data/mock-waqaf';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    appendAuditLog,
    type DisbursementRecord,
    getAdminDisbursements,
    getAdminPrograms,
    saveAdminDisbursements,
} from '@/lib/admin-storage';
import {
    formatCompactRupiah,
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import { exportDisbursementsReport } from '@/lib/export-reports';
import { cn } from '@/lib/utils';
import type {
    AkadType,
    ProgramDetail,
    TransparencyLedgerSummary,
} from '@/types/waqaf';

type ProofItem = NonNullable<DisbursementRecord['proofImages']>[number];
type DisbursementSort = 'terbaru' | 'terbesar';

interface AdminDistributionsProps extends SharedAdminAuthProps {
    programs?: ProgramDetail[];
    disbursements?: DisbursementRecord[];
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

export default function AdminDistributionsPage() {
    const page = usePage<AdminDistributionsProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(
        user?.is_read_only ?? page.props.auth?.is_read_only,
    );

    const [programs] = useState<ProgramDetail[]>(
        () => page.props.programs ?? getAdminPrograms(),
    );
    const [disbursements, setDisbursements] = useState<DisbursementRecord[]>(
        () => page.props.disbursements ?? getAdminDisbursements(),
    );
    const ledger = page.props.ledger ?? MOCK_TRANSPARENCY_LEDGER;

    // High-scale Search, Filter, Sort & Pagination State
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterAkad, setFilterAkad] = useState<'semua' | AkadType>('semua');
    const [sortBy, setSortBy] = useState<DisbursementSort>('terbaru');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [topBreakdownMode, setTopBreakdownMode] = useState<
        'unit' | 'program'
    >('unit');

    const [activeProof, setActiveProof] = useState<{
        title: string;
        caption: string;
        url: string;
    } | null>(null);

    // Create / Edit Modal State + Searchable Program Selector for 1,000+ Programs
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [selectedProgramSlug, setSelectedProgramSlug] = useState(
        programs[0]?.slug ?? 'pembangunan-masjid-green-school',
    );
    const [akadType, setAkadType] = useState<AkadType>('wakaf');
    const [beneficiaryUnit, setBeneficiaryUnit] = useState(
        programs[0]?.beneficiaryUnit ?? 'Kampus Terpadu Al-Fikri Pekanbaru',
    );
    const [amountRaw, setAmountRaw] = useState('25.000.000');
    const [dateLabel, setDateLabel] = useState('14 Mei 2025');
    const [documentCode, setDocumentCode] = useState('BAST-WKF/AF/2025/05-19');
    const [usageNote, setUsageNote] = useState('');
    const [proofList, setProofList] = useState<ProofItem[]>([]);
    const [newProofCaption, setNewProofCaption] = useState('');

    // Calculate live balances per fund category
    const wakafDisbursed = useMemo(
        () =>
            disbursements
                .filter((d) => d.akadType === 'wakaf')
                .reduce((acc, d) => acc + d.amount, 0),
        [disbursements],
    );
    const infaqDisbursed = useMemo(
        () =>
            disbursements
                .filter((d) => d.akadType === 'infaq')
                .reduce((acc, d) => acc + d.amount, 0),
        [disbursements],
    );

    const wakafCollected = ledger.fundsComparison[0]?.collectedAmount ?? 0;
    const infaqCollected = ledger.fundsComparison[1]?.collectedAmount ?? 0;
    const wakafAvailable = Math.max(0, wakafCollected - wakafDisbursed);
    const infaqAvailable = Math.max(0, infaqCollected - infaqDisbursed);

    // Best-Practice High-Cardinality Aggregation: Top-5 + Rollup "Lainnya" (Scales to 1,000+ Programs/Units!)
    const topBuckets = useMemo(
        () =>
            rankTopBuckets(
                disbursements,
                (d) =>
                    topBreakdownMode === 'unit'
                        ? d.beneficiaryUnit
                        : d.programTitle,
                (d) => d.amount,
                5,
            ),
        [disbursements, topBreakdownMode],
    );

    const filteredDisbursements = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = disbursements.filter((d) => {
            if (filterAkad !== 'semua' && d.akadType !== filterAkad) {
                return false;
            }
            if (q.length > 0) {
                return (
                    d.programTitle.toLowerCase().includes(q) ||
                    d.beneficiaryUnit.toLowerCase().includes(q) ||
                    d.documentCode.toLowerCase().includes(q) ||
                    d.usageNote.toLowerCase().includes(q)
                );
            }
            return true;
        });

        if (sortBy === 'terbesar') {
            return [...filtered].sort((a, b) => b.amount - a.amount);
        }
        return filtered;
    }, [disbursements, searchQuery, filterAkad, sortBy]);

    const pagedDisbursements = useMemo(
        () => paginateItems(filteredDisbursements, currentPage, pageSize),
        [filteredDisbursements, currentPage, pageSize],
    );

    const openCreateModal = () => {
        const firstProg = programs[0];
        setEditingId(null);

        setSelectedProgramSlug(
            firstProg?.slug ?? 'pembangunan-masjid-green-school',
        );
        setAkadType(firstProg?.akadType ?? 'wakaf');
        setBeneficiaryUnit(
            firstProg?.beneficiaryUnit ?? 'Kampus Terpadu Al-Fikri Pekanbaru',
        );
        setAmountRaw('25.000.000');
        setDateLabel('14 Mei 2025');
        setDocumentCode(`BAST-WKF/AF/2025/05-${disbursements.length + 15}`);
        setUsageNote('');
        setProofList([
            {
                id: `prf-${Date.now()}-1`,
                url: createProofImageDataUri(
                    'Dokumentasi Penyaluran Lapangan',
                    'BAST-WKF/AF/2025',
                ),
                caption: 'Foto dokumentasi serah terima penyaluran di lapangan',
            },
        ]);
        setNewProofCaption('');
        setModalOpen(true);
    };

    const openEditModal = (item: DisbursementRecord) => {
        const matchedProg = programs.find((p) => p.title === item.programTitle);
        setEditingId(item.id);

        setSelectedProgramSlug(matchedProg?.slug ?? programs[0]?.slug ?? '');
        setAkadType(item.akadType);
        setBeneficiaryUnit(item.beneficiaryUnit);
        setAmountRaw(formatNumberId(item.amount));
        setDateLabel(item.dateLabel);
        setDocumentCode(item.documentCode);
        setUsageNote(item.usageNote);
        setProofList([...(item.proofImages ?? [])]);
        setNewProofCaption('');
        setModalOpen(true);
    };

    const handleAddGeneratedProof = () => {
        const captionText =
            newProofCaption.trim() ||
            `Dokumentasi penyaluran #${proofList.length + 1} (${documentCode})`;
        const nextProof: ProofItem = {
            id: `prf-${Date.now()}`,
            url: createProofImageDataUri(
                captionText.slice(0, 32),
                documentCode || 'BAST-AF',
            ),
            caption: captionText,
        };
        setProofList((prev) => [...prev, nextProof]);
        setNewProofCaption('');
        toast.success('Bukti dokumentasi ditambahkan ke daftar.');
    };

    const handleUploadProofFiles = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) {
            return;
        }
        Array.from(files).forEach((file) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') {
                    setProofList((prev) => [
                        ...prev,
                        {
                            id: `prf-upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            url: reader.result as string,
                            caption:
                                newProofCaption.trim() ||
                                `Lampiran bukti: ${file.name}`,
                        },
                    ]);
                }
            };
            reader.readAsDataURL(file);
        });
        e.target.value = '';
        setNewProofCaption('');
        toast.success('File foto dokumentasi berhasil dilampirkan.');
    };

    const handleUpdateProofCaption = (proofId: string, caption: string) => {
        setProofList((prev) =>
            prev.map((p) => (p.id === proofId ? { ...p, caption } : p)),
        );
    };

    const handleRemoveProof = (proofId: string) => {
        setProofList((prev) => prev.filter((p) => p.id !== proofId));
    };

    const handleSaveDisbursement = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }

        const amount = parseDigitsToNumber(amountRaw);
        if (amount < 100_000) {
            toast.error('Nominal penyaluran minimal Rp 100.000.');
            return;
        }

        const existingRecord = editingId
            ? disbursements.find((d) => d.id === editingId)
            : undefined;
        const previousAmount =
            existingRecord && existingRecord.akadType === akadType
                ? existingRecord.amount
                : 0;
        const maxAvailable =
            (akadType === 'wakaf' ? wakafAvailable : infaqAvailable) +
            previousAmount;

        if (amount > maxAvailable) {
            toast.error(
                `Nominal penyaluran (${formatRupiah(amount)}) melebihi saldo tersedia pada pos ${akadType.toUpperCase()} (${formatRupiah(maxAvailable)}).`,
            );
            return;
        }

        if (!usageNote.trim() || !documentCode.trim()) {
            toast.error(
                'Kode dokumen BAST/LPJ dan rincian penggunaan dana wajib diisi.',
            );
            return;
        }

        const prog =
            programs.find((p) => p.slug === selectedProgramSlug) ?? programs[0];

        const targetId = editingId ?? `dsb-${Date.now()}`;
        const payload: DisbursementRecord = {
            id: targetId,
            dateLabel: dateLabel.trim() || '14 Mei 2025',
            programTitle: prog?.title ?? 'Program Wakaf Al-Fikri',
            beneficiaryUnit:
                beneficiaryUnit.trim() ||
                prog?.beneficiaryUnit ||
                'Yayasan Al-Fikri Riau',
            akadType,
            amount,
            usageNote: usageNote.trim(),
            documentCode: documentCode.trim().toUpperCase(),
            proofImages: proofList,
        };

        const nextList = editingId
            ? disbursements.map((d) => (d.id === editingId ? payload : d))
            : [payload, ...disbursements];

        setDisbursements(saveAdminDisbursements(nextList));
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Penyaluran & Buku Besar',
            action: editingId
                ? `Memperbarui penyaluran ${payload.documentCode} (${formatRupiah(payload.amount)}, ${payload.proofImages?.length ?? 0} foto bukti).`
                : `Mencatat penyaluran baru ${payload.documentCode} (${formatRupiah(payload.amount)}, ${payload.proofImages?.length ?? 0} foto bukti).`,
        });

        const url = editingId
            ? `/admin/penyaluran/${encodeURIComponent(editingId)}`
            : '/admin/penyaluran';
        const method = editingId ? 'PUT' : 'POST';

        void sendAdminJson<{ disbursement?: DisbursementRecord }>(url, method, {
            programSlug: prog?.slug,
            programTitle: payload.programTitle,
            beneficiaryUnit: payload.beneficiaryUnit,
            akadType: payload.akadType,
            amount: payload.amount,
            dateLabel: payload.dateLabel,
            documentCode: payload.documentCode,
            usageNote: payload.usageNote,
            proofImages: payload.proofImages,
        }).then((res) => {
            if (res?.disbursement) {
                setDisbursements((prev) =>
                    saveAdminDisbursements(
                        prev.map((d) =>
                            d.id === targetId ? res.disbursement! : d,
                        ),
                    ),
                );
            }
        });

        setModalOpen(false);
        toast.success(
            editingId
                ? `Penyaluran ${payload.documentCode} beserta ${payload.proofImages?.length ?? 0} foto dokumentasi berhasil diperbarui.`
                : `Penyaluran ${payload.documentCode} sebesar ${formatRupiah(amount)} berhasil dibukukan.`,
        );
    };

    const handleDeleteDisbursement = (item: DisbursementRecord) => {
        if (isReadOnly) {
            return;
        }
        const nextList = disbursements.filter((d) => d.id !== item.id);
        setDisbursements(saveAdminDisbursements(nextList));
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Penyaluran & Buku Besar',
            action: `Menghapus catatan penyaluran ${item.documentCode} (${formatRupiah(item.amount)}).`,
        });
        void sendAdminJson(
            `/admin/penyaluran/${encodeURIComponent(item.id)}`,
            'DELETE',
        );
        toast.success(
            `Catatan penyaluran ${item.documentCode} dihapus dan saldo pos dana telah dikembalikan.`,
        );
    };

    return (
        <>
            <Head title="Penyaluran & Buku Besar - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Penyaluran Dana, Dokumentasi BAST/LPJ & Buku Besar
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Catat pencairan dana ke unit penerima manfaat, edit atau
                        tambahkan foto dokumentasi lapangan, dan ekspor laporan
                        Excel.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            data-test="btn-export-disbursements-xls"
                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119] focus-visible:outline-hidden"
                        >
                            <FileSpreadsheetIcon className="size-4 text-[#286119]" />
                            <span>Export Laporan</span>
                            <span className="text-slate-400">▼</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="waqaf-public z-50 w-52 rounded-2xl border border-slate-200 bg-white p-1 text-xs shadow-xl"
                        >
                            <DropdownMenuItem
                                onSelect={() => {
                                    exportDisbursementsReport(
                                        filteredDisbursements,
                                        'xls',
                                    );
                                    toast.success(
                                        'Laporan Penyaluran (.xls) berhasil diunduh.',
                                    );
                                }}
                                className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-[#10325E] hover:bg-[#F2F9EC] hover:text-[#286119]"
                            >
                                Unduh Excel (.xls)
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onSelect={() => {
                                    exportDisbursementsReport(
                                        filteredDisbursements,
                                        'csv',
                                    );
                                    toast.success(
                                        'Laporan Penyaluran (.csv) berhasil diunduh.',
                                    );
                                }}
                                className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-[#10325E] hover:bg-[#F2F9EC] hover:text-[#286119]"
                            >
                                Unduh CSV Spreadsheet
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {!isReadOnly && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            data-test="btn-open-create-disbursement"
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            <PlusCircleIcon className="size-4" />
                            <span>Catat Penyaluran Dana</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Fund Balances + High-Scale Top-5 Ranked Breakdown (Replaces Unbounded BarChart) */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                        Pos Dana Wakaf
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Aset & Sarana Pendidikan Tetap
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-medium text-slate-500">
                                        Saldo Siap Salur
                                    </span>
                                    <p className="font-display text-lg font-bold whitespace-nowrap text-[#286119] tabular-nums">
                                        {formatRupiah(wakafAvailable)}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600">
                                Pokok dana dijaga 100% untuk perwujudan aset
                                tetap (ruang kelas, masjid, mushaf,
                                laboratorium).
                            </p>
                            <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-xs">
                                <span className="text-slate-500">
                                    Terhimpun:{' '}
                                    <strong className="text-[#10325E] tabular-nums">
                                        {formatRupiah(wakafCollected)}
                                    </strong>
                                </span>
                                <span className="text-slate-500">
                                    Disalurkan:{' '}
                                    <strong className="text-[#286119] tabular-nums">
                                        {formatRupiah(wakafDisbursed)}
                                    </strong>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                        Pos Dana Infaq
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Beasiswa Santri & Operasional Dakwah
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-medium text-slate-500">
                                        Saldo Siap Salur
                                    </span>
                                    <p className="font-display text-lg font-bold whitespace-nowrap text-[#286119] tabular-nums">
                                        {formatRupiah(infaqAvailable)}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600">
                                Disalurkan berkala melalui UPZ Al-Fikri untuk
                                beasiswa yatim/dhuafa dan kegiatan dakwah.
                            </p>
                            <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-xs">
                                <span className="text-slate-500">
                                    Terhimpun:{' '}
                                    <strong className="text-[#10325E] tabular-nums">
                                        {formatRupiah(infaqCollected)}
                                    </strong>
                                </span>
                                <span className="text-slate-500">
                                    Disalurkan:{' '}
                                    <strong className="text-[#286119] tabular-nums">
                                        {formatRupiah(infaqDisbursed)}
                                    </strong>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* High-Cardinality Best Practice: Top-5 Ranked Breakdown + Automatic "Lainnya" Rollup */}
                <section
                    aria-label="Konsentrasi penyaluran terbesar"
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                            <h2 className="font-display text-base font-bold text-[#10325E]">
                                Distribusi Penyaluran Terbesar (Top 5 + Lainnya)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Mengelompokkan otomatis ratusan unit/program ke
                                5 peringkat teratas + akumulasi lainnya
                            </p>
                        </div>

                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                            <button
                                type="button"
                                onClick={() => setTopBreakdownMode('unit')}
                                className={cn(
                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                    topBreakdownMode === 'unit'
                                        ? 'bg-[#286119] text-white'
                                        : 'text-slate-600 hover:text-[#10325E]',
                                )}
                            >
                                Per Unit Penerima
                            </button>
                            <button
                                type="button"
                                onClick={() => setTopBreakdownMode('program')}
                                className={cn(
                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                    topBreakdownMode === 'program'
                                        ? 'bg-[#286119] text-white'
                                        : 'text-slate-600 hover:text-[#10325E]',
                                )}
                            >
                                Per Program
                            </button>
                        </div>
                    </div>

                    <div className="mt-4 space-y-3">
                        {topBuckets.map((bucket, idx) => (
                            <div key={bucket.label} className="space-y-1">
                                <div className="flex items-baseline justify-between gap-3 text-xs">
                                    <span className="truncate font-semibold text-[#10325E]">
                                        {bucket.isOthers ? (
                                            <span className="text-slate-500">
                                                {bucket.label}
                                            </span>
                                        ) : (
                                            <>
                                                <span className="mr-1.5 inline-block w-4 font-bold text-[#286119] tabular-nums">
                                                    #{idx + 1}
                                                </span>
                                                {bucket.label}
                                            </>
                                        )}{' '}
                                        <span className="text-[11px] font-normal text-slate-400 tabular-nums">
                                            ({bucket.count} BAST/LPJ)
                                        </span>
                                    </span>
                                    <span className="shrink-0 font-bold text-[#10325E] tabular-nums">
                                        {formatRupiah(bucket.amount)}{' '}
                                        <span className="text-[11px] font-semibold text-[#286119]">
                                            ({bucket.sharePercent}%)
                                        </span>
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={cn(
                                            'h-full rounded-full',
                                            bucket.isOthers
                                                ? 'bg-slate-400'
                                                : 'bg-[#286119]',
                                        )}
                                        style={{
                                            width: `${Math.max(4, bucket.sharePercent)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Search, Filter, Sort & View Mode Toggle */}
            <div className="mt-8 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Cari kode BAST/LPJ, judul program, unit penerima manfaat, atau rincian penggunaan..."
                        aria-label="Cari riwayat penyaluran"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pr-4 pl-10 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden sm:text-sm"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                        {(
                            [
                                { id: 'semua', label: 'Semua' },
                                { id: 'wakaf', label: 'Wakaf' },
                                { id: 'infaq', label: 'Infaq' },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                    setFilterAkad(tab.id);
                                    setCurrentPage(1);
                                }}
                                className={cn(
                                    'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                    filterAkad === tab.id
                                        ? 'bg-[#286119] text-white'
                                        : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="w-52">
                        <SearchableSelect
                            value={sortBy}
                            onChange={(val) => {
                                setSortBy(val as DisbursementSort);
                                setCurrentPage(1);
                            }}
                            options={[
                                { value: 'terbaru', label: 'Urutan: Terbaru' },
                                {
                                    value: 'terbesar',
                                    label: 'Urutan: Nominal Terbesar',
                                },
                            ]}
                            searchPlaceholder="Cari urutan..."
                            aria-label="Urutkan penyaluran"
                        />
                    </div>

                    <div
                        role="group"
                        aria-label="Mode tampilan daftar penyaluran"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                viewMode === 'list'
                                    ? 'bg-[#286119] text-white'
                                    : 'text-slate-600 hover:text-[#286119]',
                            )}
                        >
                            <ListIcon className="size-3.5" />
                            <span>List</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                                viewMode === 'grid'
                                    ? 'bg-[#286119] text-white'
                                    : 'text-slate-600 hover:text-[#286119]',
                            )}
                        >
                            <LayoutGridIcon className="size-3.5" />
                            <span>Grid (4 Kolom)</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* LIST VIEW */}
            {viewMode === 'list' ? (
                <div className="mt-5 space-y-4">
                    {pagedDisbursements.map((item) => {
                        const listImages = (item.proofImages ?? []).slice(0, 4);

                        return (
                            <article
                                key={item.id}
                                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                            >
                                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                                    <div className="max-w-2xl">
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                            <span className="font-semibold text-[#10325E]">
                                                {item.dateLabel}
                                            </span>
                                            <span>·</span>
                                            <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 font-semibold text-[#286119] uppercase group-hover:bg-white">
                                                {item.akadType}
                                            </span>
                                            <span>·</span>
                                            <span className="tabular-nums">
                                                Dokumen: {item.documentCode}
                                            </span>
                                            <span>·</span>
                                            <span>{item.beneficiaryUnit}</span>
                                        </div>

                                        <h3 className="font-display mt-2 text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                            {item.programTitle}
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                                            {item.usageNote}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-wrap items-center gap-2 md:flex-col md:items-end">
                                        <div className="md:text-right">
                                            <p className="text-xs text-slate-500">
                                                Nilai Penyaluran
                                            </p>
                                            <p className="font-display mt-0.5 text-lg font-bold text-[#286119] tabular-nums">
                                                {formatRupiah(item.amount)}
                                            </p>
                                        </div>

                                        {!isReadOnly && (
                                            <div className="flex items-center gap-1.5 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                    data-test={`btn-edit-disbursement-${item.id}`}
                                                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#286119] hover:bg-[#286119] hover:text-white"
                                                >
                                                    <PencilIcon className="size-3.5" />
                                                    <span>
                                                        Edit & Dokumentasi (
                                                        {item.proofImages
                                                            ?.length ?? 0}
                                                        )
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteDisbursement(
                                                            item,
                                                        )
                                                    }
                                                    data-test={`btn-delete-disbursement-${item.id}`}
                                                    title="Hapus catatan penyaluran"
                                                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 transition hover:border-red-300 hover:bg-red-50"
                                                >
                                                    <Trash2Icon className="size-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 border-t border-slate-100 pt-3 transition-colors group-hover:border-[#4F9A2A]/20">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                                            <ImageIcon className="size-3.5 text-[#286119]" />
                                            <span>
                                                Dokumentasi BAST/LPJ (
                                                {item.proofImages?.length ?? 0}{' '}
                                                foto lampiran)
                                            </span>
                                        </span>
                                        {!isReadOnly && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(item)
                                                }
                                                className="cursor-pointer text-xs font-bold text-[#286119] hover:underline"
                                            >
                                                + Tambah / Ubah Foto Dokumentasi
                                            </button>
                                        )}
                                    </div>

                                    {listImages.length > 0 && (
                                        <ul className="mt-2.5 flex flex-wrap gap-2">
                                            {listImages.map((proof) => (
                                                <li key={proof.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveProof({
                                                                title: `${item.programTitle} (${item.documentCode})`,
                                                                caption:
                                                                    proof.caption,
                                                                url: proof.url,
                                                            })
                                                        }
                                                        className="group flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 text-left transition hover:border-[#286119] hover:bg-[#F2F9EC]"
                                                    >
                                                        <img
                                                            src={proof.url}
                                                            alt={proof.caption}
                                                            className="size-12 shrink-0 rounded-lg object-cover"
                                                        />
                                                        <span className="max-w-[140px] truncate text-xs font-medium text-slate-700">
                                                            {proof.caption}
                                                        </span>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                /* GRID VIEW (4 COLUMNS ON DESKTOP) */
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {pagedDisbursements.map((item) => {
                        const gridImages = (item.proofImages ?? []).slice(0, 3);

                        return (
                            <article
                                key={item.id}
                                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                        <span className="font-semibold text-[#10325E]">
                                            {item.dateLabel}
                                        </span>
                                        <span className="rounded-md bg-[#F2F9EC] px-2 py-0.5 font-semibold text-[#286119] uppercase group-hover:bg-white">
                                            {item.akadType}
                                        </span>
                                    </div>
                                    <h3 className="font-display mt-2 line-clamp-2 text-sm font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                        {item.programTitle}
                                    </h3>
                                    <p className="font-display mt-2 text-base font-bold text-[#286119] tabular-nums">
                                        {formatRupiah(item.amount)}
                                    </p>
                                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                                        {item.usageNote}
                                    </p>
                                </div>

                                <div className="mt-4 border-t border-slate-100 pt-3 transition-colors group-hover:border-[#4F9A2A]/20">
                                    {gridImages.length > 0 && (
                                        <ul className="mb-3 grid grid-cols-3 gap-1.5">
                                            {gridImages.map((proof) => (
                                                <li key={proof.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveProof({
                                                                title: `${item.programTitle} (${item.documentCode})`,
                                                                caption:
                                                                    proof.caption,
                                                                url: proof.url,
                                                            })
                                                        }
                                                        className="block w-full cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white"
                                                    >
                                                        <div className="aspect-[4/3] w-full overflow-hidden">
                                                            <img
                                                                src={proof.url}
                                                                alt={
                                                                    proof.caption
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        </div>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {!isReadOnly && (
                                        <div className="flex items-center justify-between gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEditModal(item)
                                                }
                                                className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-[#10325E] hover:border-[#286119] hover:bg-[#286119] hover:text-white"
                                            >
                                                <PencilIcon className="size-3" />
                                                <span>Edit & Foto</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteDisbursement(
                                                        item,
                                                    )
                                                }
                                                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2Icon className="size-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <DataPagination
                currentPage={currentPage}
                totalItems={filteredDisbursements.length}
                pageSize={pageSize}
                pageSizeOptions={[8, 16, 32]}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                itemLabel="penyaluran"
            />

            {/* Lightbox Dialog */}
            <Dialog
                open={activeProof !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setActiveProof(null);
                    }
                }}
            >
                <DialogContent className="waqaf-public max-w-3xl border-slate-200 bg-white p-4 sm:p-6">
                    {activeProof && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="font-display text-base font-bold text-[#10325E] sm:text-lg">
                                    {activeProof.title}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-600 sm:text-sm">
                                    {activeProof.caption}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                <img
                                    src={activeProof.url}
                                    alt={activeProof.caption}
                                    className="max-h-[70vh] w-full object-contain"
                                />
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Create / Edit Disbursement + Proof Documentation Manager Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="waqaf-public max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-[#0F1F33] shadow-2xl sm:max-w-4xl sm:p-8">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            {editingId
                                ? 'Edit Penyaluran Dana & Kelola Foto Dokumentasi'
                                : 'Catat Penyaluran Dana & Bukti BAST / LPJ'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Pastikan nominal pencairan tidak melebihi saldo
                            tersedia pada pos akad terkait. Anda dapat menambah,
                            mengunggah, atau menghapus foto dokumentasi kapan
                            saja.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSaveDisbursement}
                        className="mt-3 space-y-4"
                    >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="dist-prog"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Program Sasaran
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={selectedProgramSlug}
                                        onChange={(nextSlug) => {
                                            setSelectedProgramSlug(nextSlug);
                                            const prog = programs.find(
                                                (p) => p.slug === nextSlug,
                                            );
                                            if (prog) {
                                                setAkadType(prog.akadType);
                                                setBeneficiaryUnit(
                                                    prog.beneficiaryUnit,
                                                );
                                            }
                                        }}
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
                                        placeholder="Pilih program sasaran..."
                                        searchPlaceholder="Cari program sasaran (siap ratusan data)..."
                                        aria-label="Pilih program sasaran"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="dist-unit"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Unit Penerima Manfaat / Vendor
                                </label>
                                <input
                                    id="dist-unit"
                                    type="text"
                                    required
                                    value={beneficiaryUnit}
                                    onChange={(e) =>
                                        setBeneficiaryUnit(e.target.value)
                                    }
                                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-[#10325E]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="dist-akad"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Pos Dana Akad
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={akadType}
                                        onChange={(val) =>
                                            setAkadType(val as AkadType)
                                        }
                                        options={[
                                            {
                                                value: 'wakaf',
                                                label: `Pos Wakaf (${formatCompactRupiah(wakafAvailable)} saldo)`,
                                                badge: 'Pokok Utuh',
                                            },
                                            {
                                                value: 'infaq',
                                                label: `Pos Infaq (${formatCompactRupiah(infaqAvailable)} saldo)`,
                                                badge: 'Langsung Salur',
                                            },
                                        ]}
                                        placeholder="Pilih pos akad..."
                                        searchPlaceholder="Cari pos dana..."
                                        aria-label="Pos dana akad"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="dist-date"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Tanggal Penyaluran
                                </label>
                                <input
                                    id="dist-date"
                                    type="text"
                                    required
                                    value={dateLabel}
                                    onChange={(e) =>
                                        setDateLabel(e.target.value)
                                    }
                                    placeholder="Contoh: 14 Mei 2025"
                                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-[#10325E]"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="dist-doc"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Kode Dokumen BAST / LPJ
                                </label>
                                <input
                                    id="dist-doc"
                                    type="text"
                                    required
                                    value={documentCode}
                                    onChange={(e) =>
                                        setDocumentCode(e.target.value)
                                    }
                                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-[#10325E] uppercase tabular-nums"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="dist-amount"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Nominal Penyaluran (Rp)
                            </label>
                            <input
                                id="dist-amount"
                                type="text"
                                inputMode="numeric"
                                required
                                value={amountRaw}
                                onChange={(e) => {
                                    const num = parseDigitsToNumber(
                                        e.target.value,
                                    );
                                    setAmountRaw(
                                        num > 0 ? formatNumberId(num) : '',
                                    );
                                }}
                                className="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-base font-bold text-[#10325E] tabular-nums"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="dist-note"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Rincian Penggunaan Dana (Tampil di Transparansi
                                Publik)
                            </label>
                            <textarea
                                id="dist-note"
                                rows={2}
                                required
                                value={usageNote}
                                onChange={(e) => setUsageNote(e.target.value)}
                                placeholder="Tuliskan rincian realisasi fisik, pengadaan sarana, atau penyaluran beasiswa..."
                                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm text-[#10325E]"
                            />
                        </div>

                        {/* Interactive Proof Photo Manager */}
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-display text-xs font-bold text-[#10325E] sm:text-sm">
                                        Galeri Dokumentasi & Bukti BAST/LPJ (
                                        {proofList.length} Foto)
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Unggah foto lapangan/scan nota dari
                                        perangkat Anda atau tambahkan item
                                        dokumentasi baru.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-3 space-y-2">
                                <input
                                    type="text"
                                    value={newProofCaption}
                                    onChange={(e) =>
                                        setNewProofCaption(e.target.value)
                                    }
                                    placeholder="Keterangan foto dokumentasi baru (mis. Foto serah terima material tahap 2)..."
                                    aria-label="Keterangan foto dokumentasi baru"
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#10325E]"
                                />
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={handleAddGeneratedProof}
                                        data-test="btn-add-proof-item"
                                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#286119] px-3.5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                    >
                                        <PlusCircleIcon className="size-3.5" />
                                        <span>Tambah Dokumentasi</span>
                                    </button>
                                    <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]">
                                        <UploadIcon className="size-3.5 text-[#286119]" />
                                        <span>Unggah File Foto</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={handleUploadProofFiles}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            {proofList.length === 0 ? (
                                <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white p-4 text-center text-xs text-slate-500">
                                    Belum ada foto dokumentasi pada penyaluran
                                    ini. Tambahkan di atas.
                                </p>
                            ) : (
                                <ul className="mt-3 space-y-2">
                                    {proofList.map((proof) => (
                                        <li
                                            key={proof.id}
                                            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2"
                                        >
                                            <img
                                                src={proof.url}
                                                alt={proof.caption}
                                                className="h-14 w-20 shrink-0 rounded-xl border border-slate-100 object-cover"
                                            />
                                            <input
                                                type="text"
                                                value={proof.caption}
                                                onChange={(e) =>
                                                    handleUpdateProofCaption(
                                                        proof.id,
                                                        e.target.value,
                                                    )
                                                }
                                                aria-label="Edit keterangan foto dokumentasi"
                                                className="h-9 flex-1 rounded-xl border border-slate-200 px-3 text-sm text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveProof(proof.id)
                                                }
                                                title="Hapus foto ini"
                                                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                                            >
                                                <Trash2Icon className="size-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                data-test="btn-save-disbursement"
                                className="h-10 cursor-pointer rounded-xl bg-[#286119] px-5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                            >
                                {editingId
                                    ? 'Simpan Perubahan & Dokumentasi'
                                    : 'Simpan Penyaluran Baru'}
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

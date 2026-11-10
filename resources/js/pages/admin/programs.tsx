import { Head, Link, usePage } from '@inertiajs/react';
import {
    CopyIcon,
    DownloadIcon,
    ExternalLinkIcon,
    FileSpreadsheetIcon,
    NewspaperIcon,
    PencilIcon,
    PlusCircleIcon,
    SearchIcon,
    Trash2Icon,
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
import {
    createArchitecturalSvgDataUri,
    PROGRAM_CATEGORIES,
} from '@/data/mock-waqaf';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    appendAuditLog,
    getAdminPrograms,
    saveAdminPrograms,
} from '@/lib/admin-storage';
import {
    calculateProgressPercent,
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import { exportProgramsReport } from '@/lib/export-reports';
import { cn } from '@/lib/utils';
import type {
    AkadType,
    ProgramCategory,
    ProgramCategorySlug,
    ProgramDetail,
    ProgramPackage,
    ProgramStatus,
} from '@/types/waqaf';

interface AdminProgramsProps extends SharedAdminAuthProps {
    programs?: ProgramDetail[];
    categories?: ProgramCategory[];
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

export default function AdminProgramsPage() {
    const page = usePage<AdminProgramsProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(page.props.auth?.is_read_only);

    const [programs, setPrograms] = useState<ProgramDetail[]>(
        () => page.props.programs ?? getAdminPrograms(),
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedAkad, setSelectedAkad] = useState<'semua' | AkadType>(
        'semua',
    );
    const [selectedStatus, setSelectedStatus] = useState<
        'semua' | ProgramStatus
    >('semua');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Program Create / Edit Modal State
    const [programModalOpen, setProgramModalOpen] = useState(false);
    const [editingProgramId, setEditingProgramId] = useState<string | null>(
        null,
    );
    const [formTitle, setFormTitle] = useState('');
    const [formCategory, setFormCategory] = useState<ProgramCategorySlug>(
        'infrastruktur-green-school',
    );
    const [formAkad, setFormAkad] = useState<AkadType>('wakaf');
    const [formUnit, setFormUnit] = useState(
        'Kampus Terpadu Islamic Green School Al-Fikri',
    );
    const [formTargetRaw, setFormTargetRaw] = useState('250.000.000');
    const [formCollectedRaw, setFormCollectedRaw] = useState('0');
    const [formDaysRemaining, setFormDaysRemaining] = useState('60');
    const [formStatus, setFormStatus] = useState<ProgramStatus>('active');
    const [formIsUrgent, setFormIsUrgent] = useState(false);
    const [formSummary, setFormSummary] = useState('');
    const [formPackages, setFormPackages] = useState<ProgramPackage[]>([]);
    const [newPkgLabel, setNewPkgLabel] = useState('');
    const [newPkgAmountRaw, setNewPkgAmountRaw] = useState('100.000');

    // News / Updates Manager Modal State
    const [newsModalProgramId, setNewsModalProgramId] = useState<string | null>(
        null,
    );
    const [newsTitle, setNewsTitle] = useState('');
    const [newsSummary, setNewsSummary] = useState('');
    const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);

    const filteredPrograms = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return programs.filter((item) => {
            if (selectedAkad !== 'semua' && item.akadType !== selectedAkad) {
                return false;
            }
            if (selectedStatus !== 'semua' && item.status !== selectedStatus) {
                return false;
            }
            if (q.length > 0) {
                return (
                    item.title.toLowerCase().includes(q) ||
                    item.beneficiaryUnit.toLowerCase().includes(q) ||
                    item.categoryName.toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [programs, searchQuery, selectedAkad, selectedStatus]);

    const pagedPrograms = useMemo(
        () => paginateItems(filteredPrograms, currentPage, pageSize),
        [filteredPrograms, currentPage, pageSize],
    );

    const activeNewsProgram = useMemo(
        () => programs.find((p) => p.id === newsModalProgramId) ?? null,
        [programs, newsModalProgramId],
    );

    const openCreateProgramModal = () => {
        setEditingProgramId(null);
        setFormTitle('');
        setFormCategory('infrastruktur-green-school');
        setFormAkad('wakaf');
        setFormUnit('Kampus Terpadu Islamic Green School Al-Fikri');
        setFormTargetRaw('250.000.000');
        setFormCollectedRaw('0');
        setFormDaysRemaining('60');
        setFormStatus('active');
        setFormIsUrgent(false);
        setFormSummary('');
        setFormPackages([
            {
                id: `pkg-${Date.now()}-1`,
                label: '1 Paket Standar',
                amount: 100_000,
                unitLabel: 'paket',
            },
            {
                id: `pkg-${Date.now()}-2`,
                label: '5 Paket Utama',
                amount: 500_000,
                unitLabel: '5 paket',
            },
        ]);
        setProgramModalOpen(true);
    };

    const openEditProgramModal = (prog: ProgramDetail) => {
        setEditingProgramId(prog.id);
        setFormTitle(prog.title);
        setFormCategory(prog.categorySlug);
        setFormAkad(prog.akadType);
        setFormUnit(prog.beneficiaryUnit);
        setFormTargetRaw(
            prog.targetAmount ? formatNumberId(prog.targetAmount) : '',
        );
        setFormCollectedRaw(
            prog.collectedAmount > 0
                ? formatNumberId(prog.collectedAmount)
                : '0',
        );
        setFormDaysRemaining(
            prog.daysRemaining !== null ? String(prog.daysRemaining) : '',
        );
        setFormStatus(prog.status);
        setFormIsUrgent(prog.isUrgent);
        setFormSummary(prog.summary);
        setFormPackages([...prog.packages]);
        setProgramModalOpen(true);
    };

    const handleAddPackage = () => {
        const amt = parseDigitsToNumber(newPkgAmountRaw);
        if (!newPkgLabel.trim() || amt < 10_000) {
            toast.error('Isi nama paket dan nominal minimal Rp 10.000.');
            return;
        }
        setFormPackages((prev) => [
            ...prev,
            {
                id: `pkg-${Date.now()}`,
                label: newPkgLabel.trim(),
                amount: amt,
                unitLabel: 'paket',
            },
        ]);
        setNewPkgLabel('');
        setNewPkgAmountRaw('100.000');
    };

    const handleRemovePackage = (pkgId: string) => {
        setFormPackages((prev) => prev.filter((p) => p.id !== pkgId));
    };

    const handleSaveProgram = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        if (formTitle.trim().length < 5) {
            toast.error('Judul program minimal 5 karakter.');
            return;
        }

        const cat =
            PROGRAM_CATEGORIES.find((c) => c.slug === formCategory) ??
            PROGRAM_CATEGORIES[0];
        const targetAmount = parseDigitsToNumber(formTargetRaw);
        const collectedAmount = parseDigitsToNumber(formCollectedRaw);
        const days = parseInt(formDaysRemaining, 10);

        if (editingProgramId) {
            const targetId = editingProgramId;
            const nextList = programs.map((item) => {
                if (item.id !== targetId) {
                    return item;
                }
                return {
                    ...item,
                    title: formTitle.trim(),
                    categorySlug: formCategory,
                    categoryName: cat.name,
                    akadType: formAkad,
                    beneficiaryUnit: formUnit.trim(),
                    targetAmount: targetAmount > 0 ? targetAmount : null,
                    collectedAmount,
                    daysRemaining:
                        !Number.isNaN(days) && days > 0 ? days : null,
                    status: formStatus,
                    isUrgent: formIsUrgent,
                    summary: formSummary.trim() || item.summary,
                    packages: formPackages,
                };
            });
            setPrograms(saveAdminPrograms(nextList));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Program & Paket',
                action: `Memperbarui program "${formTitle.trim()}" (${formPackages.length} paket nominal).`,
            });
            void sendAdminJson<{ program?: ProgramDetail }>(
                `/admin/program/${encodeURIComponent(targetId)}`,
                'PUT',
                {
                    title: formTitle.trim(),
                    categorySlug: formCategory,
                    akadType: formAkad,
                    beneficiaryUnit: formUnit.trim(),
                    targetAmount: targetAmount > 0 ? targetAmount : null,
                    collectedAmount,
                    daysRemaining:
                        !Number.isNaN(days) && days > 0 ? days : null,
                    status: formStatus,
                    isUrgent: formIsUrgent,
                    summary: formSummary.trim(),
                    packages: formPackages,
                },
            ).then((res) => {
                if (res?.program) {
                    setPrograms((prev) =>
                        saveAdminPrograms(
                            prev.map((item) =>
                                item.id === targetId ? res.program! : item,
                            ),
                        ),
                    );
                }
            });
            toast.success(`Program "${formTitle.trim()}" berhasil diperbarui.`);
        } else {
            const slug = formTitle
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');

            const tempId = `prg-${Date.now()}`;
            const newProgram: ProgramDetail = {
                id: tempId,
                slug: `${slug}-${Date.now().toString().slice(-3)}`,
                title: formTitle.trim(),
                categorySlug: formCategory,
                categoryName: cat.name,
                akadType: formAkad,
                beneficiaryUnit: formUnit.trim(),
                summary:
                    formSummary.trim() ||
                    `Program penghimpunan ${formAkad} untuk ${formUnit.trim()}.`,
                imageUrl: createArchitecturalSvgDataUri(
                    formTitle.trim().slice(0, 32),
                    formUnit.trim().slice(0, 38),
                    '#286119',
                ),
                imageAlt: formTitle.trim(),
                targetAmount: targetAmount > 0 ? targetAmount : null,
                collectedAmount,
                donorCount: 0,
                daysRemaining: !Number.isNaN(days) && days > 0 ? days : 60,
                isUrgent: formIsUrgent,
                minAmount: 25_000,
                allowCustomAmount: true,
                status: formStatus,
                packages: formPackages,
                storyParagraphs: [
                    formSummary.trim() ||
                        `Program penghimpunan ${formAkad} di lingkungan Yayasan Wakaf Islam Al-Fikri Riau.`,
                ],
                usageBreakdown: [
                    {
                        label: 'Realisasi Utama Program',
                        percentage: 100,
                        amount: targetAmount > 0 ? targetAmount : null,
                    },
                ],
                updates: [],
                recentDonors: [],
                legalNote:
                    'Dikelola oleh Badan Wakaf Al-Fikri di bawah Yayasan Wakaf Islam Al-Fikri Riau.',
            };

            const nextList = [newProgram, ...programs];
            setPrograms(saveAdminPrograms(nextList));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Program & Paket',
                action: `Menerbitkan program baru "${newProgram.title}".`,
            });
            void sendAdminJson<{ program?: ProgramDetail }>(
                '/admin/program',
                'POST',
                {
                    title: newProgram.title,
                    categorySlug: newProgram.categorySlug,
                    akadType: newProgram.akadType,
                    beneficiaryUnit: newProgram.beneficiaryUnit,
                    summary: newProgram.summary,
                    imageUrl: newProgram.imageUrl,
                    imageAlt: newProgram.imageAlt,
                    targetAmount: newProgram.targetAmount,
                    collectedAmount: newProgram.collectedAmount,
                    daysRemaining: newProgram.daysRemaining,
                    isUrgent: newProgram.isUrgent,
                    status: newProgram.status,
                    packages: newProgram.packages,
                },
            ).then((res) => {
                if (res?.program) {
                    setPrograms((prev) =>
                        saveAdminPrograms(
                            prev.map((item) =>
                                item.id === tempId ? res.program! : item,
                            ),
                        ),
                    );
                }
            });
            toast.success(
                `Program baru "${newProgram.title}" berhasil diterbitkan.`,
            );
        }

        setProgramModalOpen(false);
    };

    const handleDuplicateProgram = (prog: ProgramDetail) => {
        if (isReadOnly) {
            return;
        }
        const tempId = `prg-${Date.now()}`;
        const copy: ProgramDetail = {
            ...prog,
            id: tempId,
            slug: `${prog.slug}-salinan-${Date.now().toString().slice(-3)}`,
            title: `${prog.title} (Salinan)`,
            collectedAmount: 0,
            donorCount: 0,
        };
        const nextList = [copy, ...programs];
        setPrograms(saveAdminPrograms(nextList));
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Program & Paket',
            action: `Menduplikasi program "${prog.title}".`,
        });
        void sendAdminJson<{ program?: ProgramDetail }>(
            `/admin/program/${encodeURIComponent(prog.id)}/duplicate`,
            'POST',
        ).then((res) => {
            if (res?.program) {
                setPrograms((prev) =>
                    saveAdminPrograms(
                        prev.map((item) =>
                            item.id === tempId ? res.program! : item,
                        ),
                    ),
                );
            }
        });
        toast.success(`Salinan program "${copy.title}" berhasil dibuat.`);
    };

    const handleDeleteProgram = (prog: ProgramDetail) => {
        if (isReadOnly) {
            return;
        }
        const nextList = programs.filter((item) => item.id !== prog.id);
        setPrograms(saveAdminPrograms(nextList));
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Program & Paket',
            action: `Menghapus program "${prog.title}".`,
        });
        void sendAdminJson(
            `/admin/program/${encodeURIComponent(prog.id)}`,
            'DELETE',
        );
        toast.success(`Program "${prog.title}" telah dihapus.`);
    };

    const handleSaveNewsUpdate = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly || !newsModalProgramId) {
            return;
        }
        if (newsTitle.trim().length < 5 || newsSummary.trim().length < 10) {
            toast.error('Judul dan isi ringkasan kabar wajib diisi.');
            return;
        }

        const targetProgId = newsModalProgramId;
        const targetUpdId = editingUpdateId;
        const cleanTitle = newsTitle.trim();
        const cleanSummary = newsSummary.trim();

        const nextList = programs.map((item) => {
            if (item.id !== targetProgId) {
                return item;
            }
            const nextUpdates = targetUpdId
                ? item.updates.map((u) =>
                      u.id === targetUpdId
                          ? {
                                ...u,
                                title: cleanTitle,
                                summary: cleanSummary,
                            }
                          : u,
                  )
                : [
                      {
                          id: `upd-${Date.now()}`,
                          publishedAt: 'Baru saja',
                          title: cleanTitle,
                          summary: cleanSummary,
                      },
                      ...item.updates,
                  ];
            return {
                ...item,
                updates: nextUpdates,
            };
        });

        setPrograms(saveAdminPrograms(nextList));
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Program & Paket',
            action: `${targetUpdId ? 'Memperbarui' : 'Menambahkan'} kabar penyaluran "${cleanTitle}".`,
        });

        const url = targetUpdId
            ? `/admin/program/${encodeURIComponent(targetProgId)}/updates/${encodeURIComponent(targetUpdId)}`
            : `/admin/program/${encodeURIComponent(targetProgId)}/updates`;
        const method = targetUpdId ? 'PUT' : 'POST';

        void sendAdminJson<{ program?: ProgramDetail }>(url, method, {
            title: cleanTitle,
            summary: cleanSummary,
        }).then((res) => {
            if (res?.program) {
                setPrograms((prev) =>
                    saveAdminPrograms(
                        prev.map((item) =>
                            item.id === targetProgId ? res.program! : item,
                        ),
                    ),
                );
            }
        });

        setNewsTitle('');
        setNewsSummary('');
        setEditingUpdateId(null);
        toast.success('Kabar penyaluran program berhasil disimpan.');
    };

    const handleDeleteNewsUpdate = (updateId: string) => {
        if (isReadOnly || !newsModalProgramId) {
            return;
        }
        const targetProgId = newsModalProgramId;
        const nextList = programs.map((item) =>
            item.id === targetProgId
                ? {
                      ...item,
                      updates: item.updates.filter((u) => u.id !== updateId),
                  }
                : item,
        );
        setPrograms(saveAdminPrograms(nextList));
        void sendAdminJson<{ program?: ProgramDetail }>(
            `/admin/program/${encodeURIComponent(targetProgId)}/updates/${encodeURIComponent(updateId)}`,
            'DELETE',
        ).then((res) => {
            if (res?.program) {
                setPrograms((prev) =>
                    saveAdminPrograms(
                        prev.map((item) =>
                            item.id === targetProgId ? res.program! : item,
                        ),
                    ),
                );
            }
        });
        toast.success('Kabar penyaluran dihapus.');
    };

    return (
        <>
            <Head title="Program & Paket - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Manajemen Program, Paket Nominal & Kabar
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Tambah, edit, duplikasi, atau hapus program wakaf &
                        infaq, atur paket nominal, dan publikasikan kabar
                        penyaluran.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            exportProgramsReport(filteredPrograms, 'xls');
                            toast.success(
                                'Rekap Program (.xls) berhasil diunduh.',
                            );
                        }}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                    >
                        <FileSpreadsheetIcon className="size-4 text-[#286119]" />
                        <span>Export Excel (.xls)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            exportProgramsReport(filteredPrograms, 'csv');
                            toast.success(
                                'Rekap Program (.csv) berhasil diunduh.',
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
                            onClick={openCreateProgramModal}
                            data-test="btn-open-create-program"
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            <PlusCircleIcon className="size-4" />
                            <span>Tambah Program Baru</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Filter Bar */}
            <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Cari judul program, kategori, atau unit penerima manfaat..."
                        aria-label="Cari program wakaf dan infaq"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pr-4 pl-10 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden sm:text-sm"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div
                        role="group"
                        aria-label="Filter jenis akad program"
                        className="flex items-center gap-1.5"
                    >
                        {(
                            [
                                { id: 'semua', label: 'Semua Akad' },
                                { id: 'wakaf', label: 'Wakaf' },
                                { id: 'infaq', label: 'Infaq' },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                    setSelectedAkad(tab.id);
                                    setCurrentPage(1);
                                }}
                                className={cn(
                                    'cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                                    selectedAkad === tab.id
                                        ? 'border-[#286119] bg-[#286119] text-white'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]',
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="w-48">
                        <SearchableSelect
                            value={selectedStatus}
                            onChange={(val) => {
                                setSelectedStatus(
                                    val as 'semua' | ProgramStatus,
                                );
                                setCurrentPage(1);
                            }}
                            options={[
                                { value: 'semua', label: 'Semua Status' },
                                {
                                    value: 'active',
                                    label: 'Aktif Menghimpun',
                                    badge: 'Aktif',
                                },
                                {
                                    value: 'completed',
                                    label: 'Tercapai / Selesai',
                                },
                                { value: 'ended', label: 'Ditutup' },
                            ]}
                            searchPlaceholder="Cari status..."
                            aria-label="Filter status program"
                        />
                    </div>
                </div>
            </div>

            {/* Programs List */}
            {filteredPrograms.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <h2 className="font-display text-base font-bold text-[#10325E]">
                        Tidak Ada Program yang Sesuai Filter
                    </h2>
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedAkad('semua');
                        }}
                        className="mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-[#286119] px-4 text-xs font-bold text-white"
                    >
                        Reset Filter Pencarian
                    </button>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {pagedPrograms.map((program) => {
                        const pct = calculateProgressPercent(
                            program.collectedAmount,
                            program.targetAmount,
                        );

                        return (
                            <article
                                key={program.id}
                                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                            >
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                    <div className="max-w-2xl">
                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 font-bold text-[#286119] uppercase group-hover:bg-white">
                                                {program.akadType}
                                            </span>
                                            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-semibold text-[#10325E] group-hover:bg-white">
                                                {program.categoryName}
                                            </span>
                                            {program.isUrgent && (
                                                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900">
                                                    Prioritas Mendesak
                                                </span>
                                            )}
                                            <span
                                                className={cn(
                                                    'rounded-md px-2.5 py-0.5 font-semibold',
                                                    program.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-800'
                                                        : 'bg-slate-200 text-slate-700',
                                                )}
                                            >
                                                {program.status === 'active'
                                                    ? 'Aktif Menghimpun'
                                                    : 'Selesai / Ditutup'}
                                            </span>
                                        </div>

                                        <h2 className="font-display mt-2 text-lg font-bold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                            {program.title}
                                        </h2>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Unit Penerima:{' '}
                                            {program.beneficiaryUnit} ·{' '}
                                            {program.packages.length} paket
                                            nominal · {program.updates.length}{' '}
                                            kabar penyaluran
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {!isReadOnly && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditProgramModal(
                                                            program,
                                                        )
                                                    }
                                                    data-test={`btn-edit-program-${program.id}`}
                                                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#286119] hover:bg-[#286119] hover:text-white"
                                                >
                                                    <PencilIcon className="size-3.5" />
                                                    <span>
                                                        Edit Program & Paket
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setNewsModalProgramId(
                                                            program.id,
                                                        );
                                                        setEditingUpdateId(
                                                            null,
                                                        );
                                                        setNewsTitle('');
                                                        setNewsSummary('');
                                                    }}
                                                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] transition hover:border-[#286119] hover:bg-[#286119] hover:text-white"
                                                >
                                                    <NewspaperIcon className="size-3.5" />
                                                    <span>
                                                        Kelola Kabar (
                                                        {program.updates.length}
                                                        )
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDuplicateProgram(
                                                            program,
                                                        )
                                                    }
                                                    title="Duplikasi program"
                                                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#286119] hover:text-[#286119]"
                                                >
                                                    <CopyIcon className="size-3.5" />
                                                    <span className="hidden sm:inline">
                                                        Duplikat
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteProgram(
                                                            program,
                                                        )
                                                    }
                                                    title="Hapus program"
                                                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-red-600 transition hover:border-red-300 hover:bg-red-50"
                                                >
                                                    <Trash2Icon className="size-3.5" />
                                                </button>
                                            </>
                                        )}

                                        <Link
                                            href={`/program/${program.slug}`}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#286119] transition hover:border-[#286119]"
                                        >
                                            <span>Pratinjau</span>
                                            <ExternalLinkIcon className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 transition-colors group-hover:border-[#4F9A2A]/20 sm:grid-cols-3">
                                    <div>
                                        <p className="text-[11px] text-slate-500">
                                            Dana Terhimpun
                                        </p>
                                        <p className="font-display text-base font-bold text-[#10325E] tabular-nums">
                                            {formatRupiah(
                                                program.collectedAmount,
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-slate-500">
                                            Target Penghimpunan
                                        </p>
                                        <p className="font-display text-base font-bold text-[#286119] tabular-nums">
                                            {program.targetAmount
                                                ? formatRupiah(
                                                      program.targetAmount,
                                                  )
                                                : 'Tanpa Batas Target'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-slate-500">
                                            Progres & Partisipasi
                                        </p>
                                        <p className="font-display text-base font-bold text-[#10325E] tabular-nums">
                                            {pct}% ({program.donorCount} wakif)
                                        </p>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                    <DataPagination
                        currentPage={currentPage}
                        totalItems={filteredPrograms.length}
                        pageSize={pageSize}
                        pageSizeOptions={[10, 25, 50]}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                        itemLabel="program"
                    />
                </div>
            )}

            {/* Create / Edit Program + Packages Modal */}
            <Dialog open={programModalOpen} onOpenChange={setProgramModalOpen}>
                <DialogContent className="waqaf-public max-h-[90vh] max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-[#0F1F33]">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            {editingProgramId
                                ? 'Edit Program Wakaf / Infaq & Paket Nominal'
                                : 'Tambah Program Wakaf / Infaq Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Atur rincian program, target dana, status, serta
                            daftar pilihan paket nominal wakaf/infaq.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSaveProgram}
                        className="mt-3 space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="new-prog-title"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Judul Program
                            </label>
                            <input
                                id="new-prog-title"
                                type="text"
                                required
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                placeholder="Contoh: Wakaf Laboratorium Komputer SMAIT Al-Fikri"
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] focus:border-[#286119] focus:outline-hidden"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="new-prog-cat"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Kategori
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formCategory}
                                        onChange={(val) =>
                                            setFormCategory(
                                                val as ProgramCategorySlug,
                                            )
                                        }
                                        options={PROGRAM_CATEGORIES.map(
                                            (c) => ({
                                                value: c.slug,
                                                label: c.name,
                                            }),
                                        )}
                                        searchPlaceholder="Cari kategori..."
                                        aria-label="Kategori program"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="new-prog-akad"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Jenis Akad
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formAkad}
                                        onChange={(val) =>
                                            setFormAkad(val as AkadType)
                                        }
                                        options={[
                                            {
                                                value: 'wakaf',
                                                label: 'Wakaf (Pokok Utuh)',
                                            },
                                            {
                                                value: 'infaq',
                                                label: 'Infaq (Langsung Salur)',
                                            },
                                        ]}
                                        searchPlaceholder="Cari akad..."
                                        aria-label="Jenis akad"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="new-prog-status"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Status Program
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formStatus}
                                        onChange={(val) =>
                                            setFormStatus(val as ProgramStatus)
                                        }
                                        options={[
                                            {
                                                value: 'active',
                                                label: 'Aktif Menghimpun',
                                                badge: 'Aktif',
                                            },
                                            {
                                                value: 'completed',
                                                label: 'Tercapai / Selesai',
                                            },
                                            {
                                                value: 'ended',
                                                label: 'Ditutup',
                                            },
                                        ]}
                                        searchPlaceholder="Cari status..."
                                        aria-label="Status program"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="new-prog-unit"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Unit Penerima Manfaat
                                </label>
                                <input
                                    id="new-prog-unit"
                                    type="text"
                                    required
                                    value={formUnit}
                                    onChange={(e) =>
                                        setFormUnit(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new-prog-target"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Target Dana (Rp)
                                </label>
                                <input
                                    id="new-prog-target"
                                    type="text"
                                    inputMode="numeric"
                                    value={formTargetRaw}
                                    onChange={(e) => {
                                        const num = parseDigitsToNumber(
                                            e.target.value,
                                        );
                                        setFormTargetRaw(
                                            num > 0 ? formatNumberId(num) : '',
                                        );
                                    }}
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] tabular-nums"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new-prog-days"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Sisa Hari & Prioritas
                                </label>
                                <div className="mt-1 flex items-center gap-2">
                                    <input
                                        id="new-prog-days"
                                        type="number"
                                        value={formDaysRemaining}
                                        onChange={(e) =>
                                            setFormDaysRemaining(e.target.value)
                                        }
                                        placeholder="Hari"
                                        className="h-10 w-20 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#10325E] tabular-nums"
                                    />
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#10325E]">
                                        <input
                                            type="checkbox"
                                            checked={formIsUrgent}
                                            onChange={(e) =>
                                                setFormIsUrgent(
                                                    e.target.checked,
                                                )
                                            }
                                            className="size-4 accent-[#286119]"
                                        />
                                        <span>Mendesak</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="new-prog-summary"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Ringkasan Program
                            </label>
                            <textarea
                                id="new-prog-summary"
                                rows={2}
                                value={formSummary}
                                onChange={(e) => setFormSummary(e.target.value)}
                                placeholder="Tuliskan deskripsi singkat manfaat dan tujuan program..."
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-[#10325E]"
                            />
                        </div>

                        {/* Package Manager inside Program Modal */}
                        <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                            <p className="font-display text-xs font-bold text-[#10325E] sm:text-sm">
                                Pilihan Paket Nominal ({formPackages.length}{' '}
                                Paket)
                            </p>
                            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                                <input
                                    type="text"
                                    value={newPkgLabel}
                                    onChange={(e) =>
                                        setNewPkgLabel(e.target.value)
                                    }
                                    placeholder="Nama paket (mis. 1 m2 Ruang Belajar)"
                                    className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-[#10325E]"
                                />
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={newPkgAmountRaw}
                                    onChange={(e) => {
                                        const num = parseDigitsToNumber(
                                            e.target.value,
                                        );
                                        setNewPkgAmountRaw(
                                            num > 0 ? formatNumberId(num) : '',
                                        );
                                    }}
                                    placeholder="Nominal (Rp)"
                                    className="h-9 w-36 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#10325E] tabular-nums"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddPackage}
                                    className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#286119] px-3 text-xs font-bold text-white"
                                >
                                    <PlusCircleIcon className="size-3.5" />
                                    <span>Tambah Paket</span>
                                </button>
                            </div>

                            {formPackages.length > 0 && (
                                <ul className="mt-3 space-y-1.5">
                                    {formPackages.map((pkg) => (
                                        <li
                                            key={pkg.id}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                                        >
                                            <div>
                                                <strong className="text-[#10325E]">
                                                    {pkg.label}
                                                </strong>{' '}
                                                <span className="font-bold text-[#286119] tabular-nums">
                                                    ({formatRupiah(pkg.amount)})
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemovePackage(pkg.id)
                                                }
                                                className="cursor-pointer text-red-600 hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setProgramModalOpen(false)}
                                className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="h-10 cursor-pointer rounded-xl bg-[#286119] px-5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                            >
                                {editingProgramId
                                    ? 'Simpan Perubahan Program'
                                    : 'Terbitkan Program'}
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Manage News / Updates Modal */}
            <Dialog
                open={newsModalProgramId !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setNewsModalProgramId(null);
                    }
                }}
            >
                <DialogContent className="waqaf-public max-h-[90vh] max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-[#0F1F33]">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            Kelola Kabar Penyaluran: {activeNewsProgram?.title}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Tambah, edit, atau hapus kabar progres yang tampil
                            pada tab Kabar Penyaluran di halaman detail program.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSaveNewsUpdate}
                        className="mt-3 space-y-3 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4"
                    >
                        <p className="font-display text-xs font-bold text-[#10325E]">
                            {editingUpdateId
                                ? 'Edit Kabar Penyaluran'
                                : 'Tulis Kabar Penyaluran Baru'}
                        </p>
                        <div>
                            <input
                                type="text"
                                required
                                value={newsTitle}
                                onChange={(e) => setNewsTitle(e.target.value)}
                                placeholder="Judul kabar (mis. Pengecoran Lantai 2 Selesai 100%)"
                                className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                        <div>
                            <textarea
                                rows={2}
                                required
                                value={newsSummary}
                                onChange={(e) => setNewsSummary(e.target.value)}
                                placeholder="Ringkasan progres penyaluran..."
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-[#10325E]"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            {editingUpdateId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingUpdateId(null);
                                        setNewsTitle('');
                                        setNewsSummary('');
                                    }}
                                    className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600"
                                >
                                    Batal Edit
                                </button>
                            )}
                            <button
                                type="submit"
                                className="h-8 cursor-pointer rounded-lg bg-[#286119] px-4 text-xs font-bold text-white"
                            >
                                {editingUpdateId
                                    ? 'Simpan Perubahan Kabar'
                                    : 'Publikasikan Kabar'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-4 space-y-2.5">
                        <p className="font-display text-xs font-bold text-[#10325E]">
                            Daftar Kabar Terbit (
                            {activeNewsProgram?.updates.length ?? 0})
                        </p>
                        {(activeNewsProgram?.updates.length ?? 0) === 0 ? (
                            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                                Belum ada kabar penyaluran pada program ini.
                            </p>
                        ) : (
                            activeNewsProgram?.updates.map((upd) => (
                                <div
                                    key={upd.id}
                                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="text-[11px] font-semibold text-[#286119]">
                                                {upd.publishedAt}
                                            </span>
                                            <h4 className="font-display text-xs font-bold text-[#10325E] sm:text-sm">
                                                {upd.title}
                                            </h4>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingUpdateId(upd.id);
                                                    setNewsTitle(upd.title);
                                                    setNewsSummary(upd.summary);
                                                }}
                                                className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-[#10325E] hover:bg-[#F2F9EC]"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteNewsUpdate(
                                                        upd.id,
                                                    )
                                                }
                                                className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-600">
                                        {upd.summary}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

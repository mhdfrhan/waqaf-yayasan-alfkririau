import { Head, usePage } from '@inertiajs/react';
import {
    DownloadIcon,
    FileSpreadsheetIcon,
    HistoryIcon,
    PencilIcon,
    PlusCircleIcon,
    SearchIcon,
    ShieldCheckIcon,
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
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    type AdminManagedUser,
    appendAuditLog,
    type AuditLogEntry,
    getAdminUsers,
    getAuditLogs,
    saveAdminUsers,
} from '@/lib/admin-storage';
import { exportAuditLogsReport } from '@/lib/export-reports';
import { cn } from '@/lib/utils';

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

const ROLE_LABELS: Record<AdminManagedUser['role'], string> = {
    super_admin: 'Super Admin',
    admin_keuangan: 'Admin Keuangan',
    admin_konten: 'Admin Konten',
    auditor: 'Auditor (Pengawas)',
    wakif: 'Wakif / Donatur',
};

const ROLE_MODULES_TEXT: Record<AdminManagedUser['role'], string> = {
    super_admin:
        'Semua 7 Modul (Ringkasan, Program, Donasi, Penyaluran, CMS, Pengurus, Pengaturan)',
    admin_keuangan: 'Ringkasan, Donasi & Verifikasi, Penyaluran & Buku Besar',
    admin_konten: 'Ringkasan, Program & Paket, Konten & Publikasi (CMS)',
    auditor:
        'Akses Baca (Read-Only) ke Ringkasan, Program, Donasi, Penyaluran, dan Audit Log',
    wakif: 'Dashboard Portofolio Wakif (/dashboard), tanpa akses ke /admin',
};

export default function AdminUsersPage() {
    const page = usePage<SharedAdminAuthProps>();
    const currentUser = page.props.auth?.user;
    const isReadOnly = Boolean(page.props.auth?.is_read_only);

    const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');
    const [users, setUsers] = useState<AdminManagedUser[]>(
        () =>
            (page.props.users as AdminManagedUser[] | undefined) ??
            getAdminUsers(),
    );
    const [logs, setLogs] = useState<AuditLogEntry[]>(
        () =>
            (page.props.logs as AuditLogEntry[] | undefined) ?? getAuditLogs(),
    );
    const [logSearch, setLogSearch] = useState('');
    const [logPage, setLogPage] = useState(1);
    const [logPageSize, setLogPageSize] = useState(10);

    const filteredLogs = useMemo(() => {
        const q = logSearch.trim().toLowerCase();
        if (!q) {
            return logs;
        }
        return logs.filter(
            (l) =>
                l.actor.toLowerCase().includes(q) ||
                l.module.toLowerCase().includes(q) ||
                l.action.toLowerCase().includes(q),
        );
    }, [logs, logSearch]);

    const pagedLogs = useMemo(
        () => paginateItems(filteredLogs, logPage, logPageSize),
        [filteredLogs, logPage, logPageSize],
    );

    // User Create / Edit Modal
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');
    const [formPhone, setFormPhone] = useState('08117501199');
    const [formRole, setFormRole] =
        useState<AdminManagedUser['role']>('admin_keuangan');
    const [formStatus, setFormStatus] =
        useState<AdminManagedUser['status']>('Aktif');

    const openCreateModal = () => {
        setEditingUserId(null);
        setFormName('');
        setFormEmail('');
        setFormPhone('08117501199');
        setFormRole('admin_keuangan');
        setFormStatus('Aktif');
        setModalOpen(true);
    };

    const openEditModal = (u: AdminManagedUser) => {
        setEditingUserId(u.id);
        setFormName(u.name);
        setFormEmail(u.email);
        setFormPhone(u.phone);
        setFormRole(u.role);
        setFormStatus(u.status);
        setModalOpen(true);
    };

    const handleSaveUser = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        if (formName.trim().length < 3 || !formEmail.includes('@')) {
            toast.error('Nama dan email pengurus wajib diisi dengan benar.');
            return;
        }

        const payload = {
            name: formName.trim(),
            email: formEmail.trim(),
            phone: formPhone.trim(),
            role: formRole,
            status: formStatus,
        };

        if (editingUserId) {
            const targetId = editingUserId;
            const next = users.map((u) =>
                u.id === targetId
                    ? {
                          ...u,
                          ...payload,
                          roleLabel: ROLE_LABELS[formRole],
                      }
                    : u,
            );
            setUsers(saveAdminUsers(next));
            setLogs(
                appendAuditLog({
                    actor: currentUser?.name,
                    role: currentUser?.role_label,
                    module: 'Pengurus & Audit Log',
                    action: `Memperbarui akun pengurus ${formName.trim()} (${ROLE_LABELS[formRole]}, ${formStatus}).`,
                }),
            );
            void sendAdminJson<{
                users?: AdminManagedUser[];
                logs?: AuditLogEntry[];
            }>(
                `/admin/pengguna/${encodeURIComponent(targetId)}`,
                'PUT',
                payload,
            ).then((res) => {
                if (res?.users) {
                    setUsers(saveAdminUsers(res.users));
                }
                if (res?.logs) {
                    setLogs(res.logs);
                }
            });
            toast.success(`Data pengurus ${formName.trim()} diperbarui.`);
        } else {
            const next: AdminManagedUser[] = [
                ...users,
                {
                    id: `usr-${Date.now()}`,
                    ...payload,
                    roleLabel: ROLE_LABELS[formRole],
                },
            ];
            setUsers(saveAdminUsers(next));
            setLogs(
                appendAuditLog({
                    actor: currentUser?.name,
                    role: currentUser?.role_label,
                    module: 'Pengurus & Audit Log',
                    action: `Menambahkan pengurus baru ${formName.trim()} sebagai ${ROLE_LABELS[formRole]}.`,
                }),
            );
            void sendAdminJson<{
                users?: AdminManagedUser[];
                logs?: AuditLogEntry[];
            }>('/admin/pengguna', 'POST', payload).then((res) => {
                if (res?.users) {
                    setUsers(saveAdminUsers(res.users));
                }
                if (res?.logs) {
                    setLogs(res.logs);
                }
            });
            toast.success(`Akun pengurus baru ${formName.trim()} ditambahkan.`);
        }
        setModalOpen(false);
    };

    const handleDeleteUser = (u: AdminManagedUser) => {
        if (isReadOnly) {
            return;
        }
        if (
            u.role === 'super_admin' &&
            users.filter((x) => x.role === 'super_admin').length <= 1
        ) {
            toast.error('Akun Super Admin utama tidak dapat dihapus.');
            return;
        }
        const next = users.filter((item) => item.id !== u.id);
        setUsers(saveAdminUsers(next));
        setLogs(
            appendAuditLog({
                actor: currentUser?.name,
                role: currentUser?.role_label,
                module: 'Pengurus & Audit Log',
                action: `Menghapus akun pengurus ${u.name} (${u.email}).`,
            }),
        );
        void sendAdminJson<{
            users?: AdminManagedUser[];
            logs?: AuditLogEntry[];
        }>(`/admin/pengguna/${encodeURIComponent(u.id)}`, 'DELETE').then(
            (res) => {
                if (res?.users) {
                    setUsers(saveAdminUsers(res.users));
                }
                if (res?.logs) {
                    setLogs(res.logs);
                }
            },
        );
        toast.success(`Akun ${u.name} telah dihapus.`);
    };

    return (
        <>
            <Head title="Pengurus & Audit Log - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Manajemen Pengurus, Hak Akses & Audit Log
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Kelola akun pengurus Badan Wakaf Al-Fikri, tetapkan
                        peran granular, dan tinjau jejak audit perubahan data.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div
                        role="tablist"
                        aria-label="Pilih tab pengguna atau audit log"
                        className="inline-flex rounded-2xl border border-slate-200 bg-white p-1"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'users'}
                            onClick={() => setActiveTab('users')}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                                activeTab === 'users'
                                    ? 'bg-[#286119] text-white'
                                    : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                            )}
                        >
                            <UsersIcon className="size-3.5" />
                            <span>Pengurus ({users.length})</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'audit'}
                            onClick={() => {
                                setLogs(getAuditLogs());
                                setActiveTab('audit');
                            }}
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                                activeTab === 'audit'
                                    ? 'bg-[#286119] text-white'
                                    : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                            )}
                        >
                            <HistoryIcon className="size-3.5" />
                            <span>Audit Log ({logs.length})</span>
                        </button>
                    </div>

                    {activeTab === 'users' && !isReadOnly && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                        >
                            <PlusCircleIcon className="size-4" />
                            <span>Tambah Pengurus</span>
                        </button>
                    )}

                    {activeTab === 'audit' && (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    exportAuditLogsReport(logs, 'xls');
                                    toast.success(
                                        'Laporan Audit Log (.xls) diunduh.',
                                    );
                                }}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#10325E] hover:bg-[#F2F9EC] hover:text-[#286119]"
                            >
                                <FileSpreadsheetIcon className="size-4 text-[#286119]" />
                                <span>Export Excel (.xls)</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    exportAuditLogsReport(logs, 'csv');
                                    toast.success(
                                        'Laporan Audit Log (.csv) diunduh.',
                                    );
                                }}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E] hover:bg-[#F2F9EC]"
                            >
                                <DownloadIcon className="size-3.5 text-[#286119]" />
                                <span>CSV</span>
                            </button>
                        </>
                    )}
                </div>
            </div>

            {activeTab === 'users' ? (
                <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] border-collapse text-left text-xs sm:text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-500">
                                    <th className="px-5 py-3.5">
                                        Nama & Kontak
                                    </th>
                                    <th className="px-4 py-3.5">
                                        Peran (Role)
                                    </th>
                                    <th className="px-4 py-3.5">
                                        Cakupan Modul Diizinkan
                                    </th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr
                                        key={u.id}
                                        className="transition-colors hover:bg-[#F2F9EC]/60"
                                    >
                                        <td className="px-5 py-4 align-top">
                                            <p className="font-display font-bold text-[#10325E]">
                                                {u.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {u.email} · {u.phone}
                                            </p>
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2F9EC] px-2.5 py-1 text-xs font-bold text-[#286119]">
                                                <ShieldCheckIcon className="size-3.5" />
                                                <span>{u.roleLabel}</span>
                                            </span>
                                        </td>
                                        <td className="max-w-xs px-4 py-4 align-top text-xs text-slate-600">
                                            {ROLE_MODULES_TEXT[u.role]}
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <span
                                                className={cn(
                                                    'rounded-lg px-2.5 py-1 text-xs font-semibold',
                                                    u.status === 'Aktif'
                                                        ? 'bg-emerald-50 text-emerald-800'
                                                        : 'bg-slate-100 text-slate-600',
                                                )}
                                            >
                                                {u.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right align-top">
                                            {isReadOnly ? (
                                                <span className="text-xs text-slate-400">
                                                    Read-Only
                                                </span>
                                            ) : (
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(u)
                                                        }
                                                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] hover:border-[#286119] hover:text-[#286119]"
                                                    >
                                                        <PencilIcon className="size-3.5" />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteUser(u)
                                                        }
                                                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2Icon className="size-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="mt-6 space-y-3">
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                        <strong>Jejak Audit Permanen (Immutable):</strong>{' '}
                        Setiap perubahan pada transaksi, penyaluran, program,
                        konten, dan pengguna tercatat otomatis di bawah ini dan
                        tidak dapat dihapus melalui antarmuka.
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="relative">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={logSearch}
                                onChange={(e) => {
                                    setLogSearch(e.target.value);
                                    setLogPage(1);
                                }}
                                placeholder="Cari nama pelaku, modul terkait, atau rincian aktivitas audit..."
                                aria-label="Cari audit log"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pr-4 pl-10 text-xs text-[#10325E] focus:border-[#286119] focus:bg-white focus:outline-hidden sm:text-sm"
                            />
                        </div>
                    </div>

                    {pagedLogs.map((log) => (
                        <article
                            key={log.id}
                            className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-[#10325E] group-hover:text-[#286119]">
                                    {log.actor}{' '}
                                    <span className="rounded bg-[#F2F9EC] px-2 py-0.5 text-[11px] font-bold text-[#286119] group-hover:bg-white">
                                        {log.role}
                                    </span>
                                </span>
                                <span className="tabular-nums">
                                    {log.timestamp} · Modul: {log.module}
                                </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-700">
                                {log.action}
                            </p>
                        </article>
                    ))}

                    <DataPagination
                        currentPage={logPage}
                        totalItems={filteredLogs.length}
                        pageSize={logPageSize}
                        pageSizeOptions={[10, 25, 50]}
                        onPageChange={setLogPage}
                        onPageSizeChange={setLogPageSize}
                        itemLabel="aktivitas audit"
                    />
                </div>
            )}

            {/* Create / Edit User Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="waqaf-public max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-[#0F1F33]">
                    <DialogHeader>
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            {editingUserId
                                ? 'Edit Akun & Peran Pengurus'
                                : 'Tambah Pengurus Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Tetapkan peran sesuai pembagian wewenang Yayasan
                            Wakaf Islam Al-Fikri Riau.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleSaveUser}
                        className="mt-3 space-y-3.5"
                    >
                        <div>
                            <label
                                htmlFor="usr-name"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Nama Lengkap & Gelar
                            </label>
                            <input
                                id="usr-name"
                                type="text"
                                required
                                value={formName}
                                onChange={(e) => setFormName(e.target.value)}
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="usr-email"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Alamat Email Resmi
                                </label>
                                <input
                                    id="usr-email"
                                    type="email"
                                    required
                                    value={formEmail}
                                    onChange={(e) =>
                                        setFormEmail(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-[#10325E]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="usr-phone"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nomor WhatsApp
                                </label>
                                <input
                                    id="usr-phone"
                                    type="tel"
                                    value={formPhone}
                                    onChange={(e) =>
                                        setFormPhone(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-[#10325E] tabular-nums"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="usr-role"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Peran (Role)
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formRole}
                                        onChange={(val) =>
                                            setFormRole(
                                                val as AdminManagedUser['role'],
                                            )
                                        }
                                        options={[
                                            {
                                                value: 'super_admin',
                                                label: 'Super Admin',
                                                description:
                                                    'Akses penuh 7 modul',
                                            },
                                            {
                                                value: 'admin_keuangan',
                                                label: 'Admin Keuangan',
                                                description:
                                                    'Donasi, penyaluran & buku besar',
                                            },
                                            {
                                                value: 'admin_konten',
                                                label: 'Admin Konten',
                                                description:
                                                    'Program & konten publikasi',
                                            },
                                            {
                                                value: 'auditor',
                                                label: 'Auditor (Pengawas)',
                                                description:
                                                    'Akses baca (read-only)',
                                            },
                                            {
                                                value: 'wakif',
                                                label: 'Wakif / Donatur',
                                                description:
                                                    'Dashboard wakif pribadi',
                                            },
                                        ]}
                                        placeholder="Pilih peran..."
                                        searchPlaceholder="Cari peran..."
                                        aria-label="Peran pengurus"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="usr-status"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Status Akun
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={formStatus}
                                        onChange={(val) =>
                                            setFormStatus(
                                                val as AdminManagedUser['status'],
                                            )
                                        }
                                        options={[
                                            {
                                                value: 'Aktif',
                                                label: 'Aktif',
                                                badge: 'Aktif',
                                            },
                                            {
                                                value: 'Nonaktif',
                                                label: 'Nonaktif',
                                            },
                                        ]}
                                        placeholder="Pilih status..."
                                        searchPlaceholder="Cari status..."
                                        aria-label="Status akun"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-10 cursor-pointer rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="h-10 cursor-pointer rounded-xl bg-[#286119] px-5 text-xs font-bold text-white"
                            >
                                Simpan Pengurus
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

import { Head, usePage } from '@inertiajs/react';
import { PencilIcon, PlusCircleIcon, SaveIcon, Trash2Icon } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    appendAuditLog,
    getOfficialBanks,
    type OfficialBankAccount,
    saveOfficialBanks,
} from '@/lib/admin-storage';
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

export default function AdminSettingsPage() {
    const page = usePage<SharedAdminAuthProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(page.props.auth?.is_read_only);

    const [activeTab, setActiveTab] = useState<'identity' | 'banks' | 'pledge'>(
        'identity',
    );

    const serverSettings =
        (page.props.settings as Record<string, string> | undefined) ?? {};

    // Identity Fields
    const [foundationName, setFoundationName] = useState(
        serverSettings.foundationName ?? FOUNDATION_IDENTITY.name,
    );
    const [waqafBodyName, setWaqafBodyName] = useState(
        serverSettings.waqafBodyName ?? FOUNDATION_IDENTITY.waqafBodyName,
    );
    const [kemendikdasmenNo, setKemendikdasmenNo] = useState(
        serverSettings.kemendikdasmenNo ?? FOUNDATION_IDENTITY.deedNumber,
    );
    const [kemenkumhamNo, setKemenkumhamNo] = useState(
        serverSettings.kemenkumhamNo ?? FOUNDATION_IDENTITY.kemenkumhamDecree,
    );
    const [phone, setPhone] = useState(
        serverSettings.phone ?? FOUNDATION_IDENTITY.phoneFax,
    );
    const [email, setEmail] = useState(
        serverSettings.email ?? FOUNDATION_IDENTITY.email,
    );
    const [address, setAddress] = useState(
        serverSettings.address ?? FOUNDATION_IDENTITY.address,
    );
    const [pledgeText, setPledgeText] = useState(
        serverSettings.pledgeText ??
            'Saya ikrarkan wakaf uang ini karena Allah Taala melalui Badan Wakaf Al-Fikri (Yayasan Wakaf Islam Al-Fikri Riau) agar pokok dananya dijaga utuh dan manfaatnya disalurkan bagi pendidikan dan dakwah umat.',
    );
    const [signerName, setSignerName] = useState(
        serverSettings.signerName ?? FOUNDATION_IDENTITY.leaderName,
    );
    const [waTemplate, setWaTemplate] = useState(
        serverSettings.waTemplate ??
            'Jazakumullahu khairan Bapak/Ibu {nama_wakif}, setoran {jenis_akad} Anda sebesar {nominal} pada program "{judul_program}" (Invoice: {nomor_invoice}) telah kami terima dan diverifikasi Lunas.',
    );

    // Official Banks CRUD State
    const [banks, setBanks] = useState<OfficialBankAccount[]>(
        () =>
            (page.props.banks as OfficialBankAccount[] | undefined) ??
            getOfficialBanks(),
    );
    const [editingBankId, setEditingBankId] = useState<string | null>(null);
    const [bankName, setBankName] = useState('Bank Syariah Indonesia (BSI)');
    const [accountNumber, setAccountNumber] = useState('');
    const [accountHolder, setAccountHolder] = useState(
        'Yayasan Wakaf Islam Al Fikri Riau',
    );
    const [fundDesignation, setFundDesignation] =
        useState<OfficialBankAccount['fundDesignation']>('Wakaf');

    const handleSaveSettings = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        appendAuditLog({
            actor: user?.name,
            role: user?.role_label,
            module: 'Pengaturan Lembaga',
            action: 'Memperbarui konfigurasi identitas resmi yayasan, pejabat sertifikat, dan template notifikasi.',
        });
        void sendAdminJson('/admin/pengaturan', 'PUT', {
            foundationName,
            waqafBodyName,
            kemendikdasmenNo,
            kemenkumhamNo,
            phone,
            email,
            address,
            pledgeText,
            signerName,
            waTemplate,
        });
        toast.success(
            'Pengaturan identitas lembaga dan parameter wakaf berhasil disimpan.',
        );
    };

    const handleSaveBank = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        if (!accountNumber.trim() || !accountHolder.trim()) {
            toast.error('Nomor rekening dan atas nama rekening wajib diisi.');
            return;
        }
        const payload = {
            bankName: bankName.trim(),
            accountNumber: accountNumber.trim(),
            accountHolder: accountHolder.trim(),
            fundDesignation,
        };
        if (editingBankId) {
            const targetId = editingBankId;
            const next = banks.map((b) =>
                b.id === targetId
                    ? {
                          ...b,
                          ...payload,
                      }
                    : b,
            );
            setBanks(saveOfficialBanks(next));
            void sendAdminJson<{ banks?: OfficialBankAccount[] }>(
                `/admin/pengaturan/banks/${encodeURIComponent(targetId)}`,
                'PUT',
                payload,
            ).then((res) => {
                if (res?.banks) {
                    setBanks(saveOfficialBanks(res.banks));
                }
            });
            setEditingBankId(null);
            toast.success('Rekening bank resmi berhasil diperbarui.');
        } else {
            const next: OfficialBankAccount[] = [
                ...banks,
                {
                    id: `bnk-${Date.now()}`,
                    ...payload,
                    isActive: true,
                },
            ];
            setBanks(saveOfficialBanks(next));
            void sendAdminJson<{ banks?: OfficialBankAccount[] }>(
                '/admin/pengaturan/banks',
                'POST',
                payload,
            ).then((res) => {
                if (res?.banks) {
                    setBanks(saveOfficialBanks(res.banks));
                }
            });
            toast.success('Rekening bank resmi baru berhasil ditambahkan.');
        }
        setAccountNumber('');
    };

    const handleDeleteBank = (id: string) => {
        if (isReadOnly) {
            return;
        }
        const next = banks.filter((b) => b.id !== id);
        setBanks(saveOfficialBanks(next));
        void sendAdminJson<{ banks?: OfficialBankAccount[] }>(
            `/admin/pengaturan/banks/${encodeURIComponent(id)}`,
            'DELETE',
        ).then((res) => {
            if (res?.banks) {
                setBanks(saveOfficialBanks(res.banks));
            }
        });
        toast.success('Rekening bank resmi dihapus.');
    };

    return (
        <>
            <Head title="Pengaturan Lembaga - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Pengaturan Identitas Lembaga, Rekening & Akad
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Konfigurasi data resmi Yayasan Wakaf Islam Al-Fikri
                        Riau, daftar rekening bank resmi, dan template pesan
                        WhatsApp.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Pilih tab pengaturan"
                    className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'identity'}
                        onClick={() => setActiveTab('identity')}
                        className={cn(
                            'cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                            activeTab === 'identity'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        Identitas & Legalitas
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'banks'}
                        onClick={() => setActiveTab('banks')}
                        className={cn(
                            'cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                            activeTab === 'banks'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        Rekening Bank Resmi ({banks.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'pledge'}
                        onClick={() => setActiveTab('pledge')}
                        className={cn(
                            'cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                            activeTab === 'pledge'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        Ikrar & Template WA
                    </button>
                </div>
            </div>

            {activeTab === 'identity' && (
                <form
                    onSubmit={handleSaveSettings}
                    className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="set-name"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Nama Resmi Yayasan
                            </label>
                            <input
                                id="set-name"
                                type="text"
                                disabled={isReadOnly}
                                value={foundationName}
                                onChange={(e) =>
                                    setFoundationName(e.target.value)
                                }
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="set-body"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Unit Pengelola Wakaf (Nazhir)
                            </label>
                            <input
                                id="set-body"
                                type="text"
                                disabled={isReadOnly}
                                value={waqafBodyName}
                                onChange={(e) =>
                                    setWaqafBodyName(e.target.value)
                                }
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="set-dikdasmen"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                SK Kemendikdasmen RI
                            </label>
                            <input
                                id="set-dikdasmen"
                                type="text"
                                disabled={isReadOnly}
                                value={kemendikdasmenNo}
                                onChange={(e) =>
                                    setKemendikdasmenNo(e.target.value)
                                }
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] tabular-nums"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="set-ahu"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                SK Kemenkumham RI (AHU)
                            </label>
                            <input
                                id="set-ahu"
                                type="text"
                                disabled={isReadOnly}
                                value={kemenkumhamNo}
                                onChange={(e) =>
                                    setKemenkumhamNo(e.target.value)
                                }
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] tabular-nums"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="set-phone"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Nomor Layanan WhatsApp Sekretariat
                            </label>
                            <input
                                id="set-phone"
                                type="text"
                                disabled={isReadOnly}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] tabular-nums"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="set-email"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Email Resmi Sekretariat
                            </label>
                            <input
                                id="set-email"
                                type="email"
                                disabled={isReadOnly}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="set-addr"
                                className="block text-xs font-semibold text-[#10325E]"
                            >
                                Alamat Sekretariat & Kampus Utama
                            </label>
                            <input
                                id="set-addr"
                                type="text"
                                disabled={isReadOnly}
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                            />
                        </div>
                    </div>

                    {!isReadOnly && (
                        <div className="flex justify-end border-t border-slate-100 pt-4">
                            <button
                                type="submit"
                                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-5 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                            >
                                <SaveIcon className="size-4" />
                                <span>Simpan Perubahan Identitas</span>
                            </button>
                        </div>
                    )}
                </form>
            )}

            {activeTab === 'banks' && (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-7">
                        {banks.map((b) => (
                            <article
                                key={b.id}
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]"
                            >
                                <div>
                                    <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 text-[11px] font-bold text-[#286119] group-hover:bg-white">
                                        Pos {b.fundDesignation}
                                    </span>
                                    <h3 className="font-display mt-1.5 text-base font-bold text-[#10325E]">
                                        {b.bankName} ·{' '}
                                        <span className="text-[#286119] tabular-nums">
                                            {b.accountNumber}
                                        </span>
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        a.n. {b.accountHolder}
                                    </p>
                                </div>
                                {!isReadOnly && (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingBankId(b.id);
                                                setBankName(b.bankName);
                                                setAccountNumber(
                                                    b.accountNumber,
                                                );
                                                setAccountHolder(
                                                    b.accountHolder,
                                                );
                                                setFundDesignation(
                                                    b.fundDesignation,
                                                );
                                            }}
                                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] hover:border-[#286119] hover:text-[#286119]"
                                        >
                                            <PencilIcon className="size-3.5" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDeleteBank(b.id)
                                            }
                                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                                        >
                                            <Trash2Icon className="size-3.5" />
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>

                    {!isReadOnly && (
                        <form
                            onSubmit={handleSaveBank}
                            className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
                        >
                            <h2 className="font-display text-base font-bold text-[#10325E]">
                                {editingBankId
                                    ? 'Edit Rekening Bank Resmi'
                                    : 'Tambah Rekening Bank Resmi'}
                            </h2>
                            <div>
                                <label
                                    htmlFor="bnk-name"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nama Bank
                                </label>
                                <input
                                    id="bnk-name"
                                    type="text"
                                    required
                                    value={bankName}
                                    onChange={(e) =>
                                        setBankName(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-[#10325E]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="bnk-no"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Nomor Rekening
                                </label>
                                <input
                                    id="bnk-no"
                                    type="text"
                                    required
                                    value={accountNumber}
                                    onChange={(e) =>
                                        setAccountNumber(e.target.value)
                                    }
                                    placeholder="Contoh: 7182940019"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-[#10325E] tabular-nums"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="bnk-holder"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Atas Nama Rekening
                                </label>
                                <input
                                    id="bnk-holder"
                                    type="text"
                                    required
                                    value={accountHolder}
                                    onChange={(e) =>
                                        setAccountHolder(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-[#10325E]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="bnk-fund"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Peruntukan Pos Dana
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={fundDesignation}
                                        onChange={(val) =>
                                            setFundDesignation(
                                                val as OfficialBankAccount['fundDesignation'],
                                            )
                                        }
                                        options={[
                                            {
                                                value: 'Wakaf',
                                                label: 'Pos Dana Wakaf',
                                                description:
                                                    'Aset & sarana pendidikan tetap',
                                            },
                                            {
                                                value: 'Infaq & Operasional',
                                                label: 'Pos Infaq & Operasional',
                                                description:
                                                    'Beasiswa santri & operasional',
                                            },
                                        ]}
                                        placeholder="Pilih peruntukan pos dana..."
                                        searchPlaceholder="Cari peruntukan..."
                                        aria-label="Peruntukan pos dana"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white"
                            >
                                <PlusCircleIcon className="size-4" />
                                <span>
                                    {editingBankId
                                        ? 'Simpan Perubahan Rekening'
                                        : 'Tambahkan Rekening Resmi'}
                                </span>
                            </button>
                        </form>
                    )}
                </div>
            )}

            {activeTab === 'pledge' && (
                <form
                    onSubmit={handleSaveSettings}
                    className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
                >
                    <div>
                        <label
                            htmlFor="set-signer"
                            className="block text-xs font-semibold text-[#10325E]"
                        >
                            Pejabat Penandatangan Sertifikat Apresiasi Wakaf
                        </label>
                        <input
                            id="set-signer"
                            type="text"
                            disabled={isReadOnly}
                            value={signerName}
                            onChange={(e) => setSignerName(e.target.value)}
                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-[#10325E]"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="set-pledge"
                            className="block text-xs font-semibold text-[#10325E]"
                        >
                            Teks Lafaz Ikrar Wakaf Digital (Bahasa Indonesia)
                        </label>
                        <textarea
                            id="set-pledge"
                            rows={3}
                            disabled={isReadOnly}
                            value={pledgeText}
                            onChange={(e) => setPledgeText(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-[#10325E]"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="set-wa-tpl"
                            className="block text-xs font-semibold text-[#10325E]"
                        >
                            Template Pesan WhatsApp Otomatis Saat Donasi Lunas
                        </label>
                        <textarea
                            id="set-wa-tpl"
                            rows={3}
                            disabled={isReadOnly}
                            value={waTemplate}
                            onChange={(e) => setWaTemplate(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-[#10325E]"
                        />
                    </div>
                    {!isReadOnly && (
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#286119] px-5 text-xs font-bold text-white"
                            >
                                <SaveIcon className="size-4" />
                                <span>Simpan Ikrar & Template</span>
                            </button>
                        </div>
                    )}
                </form>
            )}
        </>
    );
}

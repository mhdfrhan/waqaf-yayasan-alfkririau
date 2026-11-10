import {
    MOCK_BANNERS,
    MOCK_FAQS,
    MOCK_PROGRAMS,
    MOCK_TRANSPARENCY_LEDGER,
} from '@/data/mock-waqaf';
import type {
    BannerItem,
    FaqItem,
    ProgramDetail,
    TransparencyLedgerSummary,
} from '@/types/waqaf';

export type DisbursementRecord =
    TransparencyLedgerSummary['disbursements'][number];

export interface AdminArticleItem {
    id: string;
    title: string;
    slug: string;
    category: 'Kabar Wakaf' | 'Laporan Penyaluran' | 'Kegiatan Yayasan';
    publishedAt: string;
    status: 'published' | 'draft';
    summary: string;
    author: string;
}

export interface AdminManagedUser {
    id: string;
    name: string;
    email: string;
    phone: string;
    role:
        | 'super_admin'
        | 'admin_keuangan'
        | 'admin_konten'
        | 'auditor'
        | 'wakif';
    roleLabel: string;
    status: 'Aktif' | 'Nonaktif';
}

export interface OfficialBankAccount {
    id: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    fundDesignation: 'Wakaf' | 'Infaq & Operasional';
    isActive: boolean;
}

export interface AuditLogEntry {
    id: string;
    timestamp: string;
    actor: string;
    role: string;
    module: string;
    action: string;
}

const KEYS = {
    programs: 'waqaf_admin_programs_v1',
    disbursements: 'waqaf_admin_disbursements_v1',
    banners: 'waqaf_admin_banners_v1',
    articles: 'waqaf_admin_articles_v1',
    faqs: 'waqaf_admin_faqs_v1',
    users: 'waqaf_admin_users_v1',
    banks: 'waqaf_admin_banks_v1',
    auditLogs: 'waqaf_admin_audit_logs_v1',
} as const;

const SEED_ARTICLES: AdminArticleItem[] = [
    {
        id: 'art-01',
        title: 'Progres Pengecoran Lantai Dasar Masjid & Ruang Kelas Islamic Green School',
        slug: 'progres-pengecoran-lantai-dasar-masjid-green-school',
        category: 'Kabar Wakaf',
        publishedAt: '12 Mei 2025',
        status: 'published',
        summary:
            'Tim pembangunan Badan Wakaf Al-Fikri bersama pengawas yayasan telah menyelesaikan pengecoran kolom utama dan lantai dasar ruang belajar terpadu di kampus Pekanbaru.',
        author: 'Tim Program & Humas Al-Fikri',
    },
    {
        id: 'art-02',
        title: 'Penyerahan 420 Mushaf Al-Quran Hafalan untuk Santri SDIT & SMPIT Al-Fikri',
        slug: 'penyerahan-420-mushaf-alquran-hafalan-santri',
        category: 'Laporan Penyaluran',
        publishedAt: '03 Mei 2025',
        status: 'published',
        summary:
            'Sebanyak 420 eksemplar mushaf tahfidz pojok 15 baris dan 12 rak kayu telah diserahterimakan kepada koordinator halaqah Al-Quran.',
        author: 'Tim Program & Humas Al-Fikri',
    },
    {
        id: 'art-03',
        title: 'Penyaluran Beasiswa Pendidikan Yatim & Dhuafa Semester Genap',
        slug: 'penyaluran-beasiswa-pendidikan-yatim-dhuafa-genap',
        category: 'Kegiatan Yayasan',
        publishedAt: '24 Apr 2025',
        status: 'published',
        summary:
            'UPZ Al-Fikri menyalurkan bantuan SPP dan perlengkapan sekolah bagi 38 siswa yatim dan dhuafa lintas jenjang pendidikan.',
        author: 'Bendahara Badan Wakaf Al-Fikri',
    },
];

const SEED_USERS: AdminManagedUser[] = [
    {
        id: 'usr-1',
        name: 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
        email: 'superadmin@alfikririau.sch.id',
        phone: '08117501101',
        role: 'super_admin',
        roleLabel: 'Super Admin',
        status: 'Aktif',
    },
    {
        id: 'usr-2',
        name: 'Bendahara Badan Wakaf Al-Fikri',
        email: 'keuangan@alfikririau.sch.id',
        phone: '08117501102',
        role: 'admin_keuangan',
        roleLabel: 'Admin Keuangan',
        status: 'Aktif',
    },
    {
        id: 'usr-3',
        name: 'Tim Program & Humas Al-Fikri',
        email: 'konten@alfikririau.sch.id',
        phone: '08117501103',
        role: 'admin_konten',
        roleLabel: 'Admin Konten',
        status: 'Aktif',
    },
    {
        id: 'usr-4',
        name: 'Dewan Pengawas Yayasan Al-Fikri',
        email: 'auditor@alfikririau.sch.id',
        phone: '08117501104',
        role: 'auditor',
        roleLabel: 'Auditor (Pengawas)',
        status: 'Aktif',
    },
    {
        id: 'usr-5',
        name: 'H. Ahmad Fauzi (Wakif)',
        email: 'wakif@alfikririau.sch.id',
        phone: '081234567890',
        role: 'wakif',
        roleLabel: 'Wakif / Donatur',
        status: 'Aktif',
    },
];

const SEED_BANKS: OfficialBankAccount[] = [
    {
        id: 'bnk-1',
        bankName: 'Bank Syariah Indonesia (BSI)',
        accountNumber: '7182940019',
        accountHolder: 'Yayasan Wakaf Islam Al Fikri Riau (Wakaf)',
        fundDesignation: 'Wakaf',
        isActive: true,
    },
    {
        id: 'bnk-2',
        bankName: 'Bank Riau Kepri Syariah (BRKS)',
        accountNumber: '8201149820',
        accountHolder: 'Badan Wakaf Al-Fikri Riau',
        fundDesignation: 'Wakaf',
        isActive: true,
    },
    {
        id: 'bnk-3',
        bankName: 'Bank Syariah Indonesia (BSI)',
        accountNumber: '7182940027',
        accountHolder: 'UPZ Yayasan Wakaf Islam Al Fikri Riau (Infaq)',
        fundDesignation: 'Infaq & Operasional',
        isActive: true,
    },
];

const SEED_AUDIT_LOGS: AuditLogEntry[] = [];

function safeRead<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') {
        return fallback;
    }
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) {
            return fallback;
        }
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

function safeWrite<T>(key: string, value: T): void {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore quota errors
    }
}

export function getAuditLogs(): AuditLogEntry[] {
    return safeRead<AuditLogEntry[]>(KEYS.auditLogs, SEED_AUDIT_LOGS);
}

export function appendAuditLog(entry: {
    actor?: string;
    role?: string;
    module: string;
    action: string;
}): AuditLogEntry[] {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())} WIB`;

    const current = getAuditLogs();
    const next: AuditLogEntry[] = [
        {
            id: `log-${Date.now()}`,
            timestamp,
            actor: entry.actor ?? 'Pengurus Al-Fikri',
            role: entry.role ?? 'Admin',
            module: entry.module,
            action: entry.action,
        },
        ...current,
    ];
    safeWrite(KEYS.auditLogs, next);
    return next;
}

export function getAdminPrograms(): ProgramDetail[] {
    return safeRead<ProgramDetail[]>(KEYS.programs, MOCK_PROGRAMS);
}

export function saveAdminPrograms(programs: ProgramDetail[]): ProgramDetail[] {
    safeWrite(KEYS.programs, programs);
    return programs;
}

export function getAdminDisbursements(): DisbursementRecord[] {
    return safeRead<DisbursementRecord[]>(
        KEYS.disbursements,
        MOCK_TRANSPARENCY_LEDGER.disbursements,
    );
}

export function saveAdminDisbursements(
    items: DisbursementRecord[],
): DisbursementRecord[] {
    safeWrite(KEYS.disbursements, items);
    return items;
}

export function getAdminBanners(): BannerItem[] {
    return safeRead<BannerItem[]>(KEYS.banners, MOCK_BANNERS);
}

export function saveAdminBanners(banners: BannerItem[]): BannerItem[] {
    safeWrite(KEYS.banners, banners);
    return banners;
}

export function getAdminArticles(): AdminArticleItem[] {
    return safeRead<AdminArticleItem[]>(KEYS.articles, SEED_ARTICLES);
}

export function saveAdminArticles(
    articles: AdminArticleItem[],
): AdminArticleItem[] {
    safeWrite(KEYS.articles, articles);
    return articles;
}

export function getAdminFaqs(): FaqItem[] {
    return safeRead<FaqItem[]>(KEYS.faqs, MOCK_FAQS);
}

export function saveAdminFaqs(faqs: FaqItem[]): FaqItem[] {
    safeWrite(KEYS.faqs, faqs);
    return faqs;
}

export function getAdminUsers(): AdminManagedUser[] {
    return safeRead<AdminManagedUser[]>(KEYS.users, SEED_USERS);
}

export function saveAdminUsers(users: AdminManagedUser[]): AdminManagedUser[] {
    safeWrite(KEYS.users, users);
    return users;
}

export function getOfficialBanks(): OfficialBankAccount[] {
    return safeRead<OfficialBankAccount[]>(KEYS.banks, SEED_BANKS);
}

export function saveOfficialBanks(
    banks: OfficialBankAccount[],
): OfficialBankAccount[] {
    safeWrite(KEYS.banks, banks);
    return banks;
}

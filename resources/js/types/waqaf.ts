export type ProgramCategorySlug =
    | 'mendesak'
    | 'infrastruktur-green-school'
    | 'pendidikan-quran'
    | 'wakaf-produktif'
    | 'infaq-sosial';

export type AkadType = 'wakaf' | 'infaq';
export type ProgramStatus = 'active' | 'completed' | 'ended';
export type DonationStatus = 'pending' | 'paid' | 'expired' | 'failed';
export type PaymentChannelCode = 'qris' | 'va_bsi' | 'va_muamalat';

export interface ProgramCategory {
    id: string;
    slug: ProgramCategorySlug;
    name: string;
    shortLabel: string;
    description: string;
}

export interface ProgramPackage {
    id: string;
    label: string;
    amount: number;
    unitLabel: string;
    description?: string;
}

export interface ProgramUpdateItem {
    id: string;
    publishedAt: string;
    title: string;
    summary: string;
}

export interface PublicDonorItem {
    id: string;
    displayName: string;
    amount: number | null;
    createdAtHuman: string;
    prayer?: string;
}

export interface ProgramSummary {
    id: string;
    slug: string;
    title: string;
    categorySlug: ProgramCategorySlug;
    categoryName: string;
    akadType: AkadType;
    beneficiaryUnit: string;
    summary: string;
    imageUrl: string;
    imageAlt: string;
    targetAmount: number | null;
    collectedAmount: number;
    donorCount: number;
    daysRemaining: number | null;
    isUrgent: boolean;
    minAmount: number;
    allowCustomAmount: boolean;
    status: ProgramStatus;
    packages: ProgramPackage[];
}

export interface ProgramDetail extends ProgramSummary {
    storyParagraphs: string[];
    usageBreakdown: Array<{
        label: string;
        percentage: number;
        amount: number | null;
    }>;
    updates: ProgramUpdateItem[];
    recentDonors: PublicDonorItem[];
    legalNote: string;
}

export interface BannerItem {
    id: string;
    imageUrl: string;
    imageAlt: string;
    linkUrl?: string;
}

export interface PaymentChannelOption {
    code: PaymentChannelCode;
    group: 'qris' | 'va' | 'ewallet';
    label: string;
    shortNote: string;
    feeType: 'flat' | 'percent';
    feeValue: number;
    expiryMinutes: number;
    instructions: string[];
}

export interface PublicDonationReceipt {
    publicCode: string;
    invoiceNo: string;
    programSlug: string;
    programTitle: string;
    akadType: AkadType;
    donorDisplayName: string;
    onBehalfOf?: string;
    prayer?: string;
    baseAmount: number;
    feeAmount: number;
    totalAmount: number;
    feeCoveredByDonor: boolean;
    paymentChannelCode: PaymentChannelCode;
    paymentCode: string;
    status: DonationStatus;
    createdAtIso: string;
    expiresAtIso: string;
    paidAtIso?: string;
    certificateCode?: string;
    snapToken?: string;
    snapRedirectUrl?: string;
    qrImageUrl?: string;
    securitySeal?: string;
    verificationUrl?: string;
}

export interface TransparencyLedgerSummary {
    periodLabel: string;
    isMockDataset: boolean;
    totalCollected: number;
    totalDisbursed: number;
    managedBalance: number;
    activeProgramsCount?: number;
    totalWakifCount: number;
    fundsComparison: Array<{
        fundType: AkadType;
        label: string;
        principleNote: string;
        collectedAmount: number;
        disbursedAmount: number;
        managedBalance: number;
    }>;
    disbursements: Array<{
        id: string;
        dateLabel: string;
        programTitle: string;
        beneficiaryUnit: string;
        akadType: AkadType;
        amount: number;
        usageNote: string;
        documentCode: string;
        proofImages: Array<{
            id: string;
            url: string;
            caption: string;
        }>;
    }>;
}

export interface FoundationIdentity {
    name: string;
    waqafBodyName: string;
    upzName: string;
    leaderName: string;
    foundedDateLabel: string;
    deedNumber: string;
    deedDateLabel: string;
    notaryName: string;
    kemenkumhamDecree: string;
    kemenkumhamDateLabel: string;
    city: string;
    address: string;
    campusCenterAddress: string;
    phoneFax: string;
    email: string;
    officialWebsite: string;
    spmbUrl: string;
    pillars: Array<{
        title: string;
        description: string;
    }>;
    educationUnits: Array<{
        code: string;
        name: string;
        levelLabel: string;
        location: string;
        focus: string;
    }>;
    governanceSummary: Array<{
        role: string;
        count: number;
        duty: string;
    }>;
}

export interface FaqItem {
    id: string;
    category: 'wakaf-infaq' | 'pembayaran' | 'privasi-bukti';
    question: string;
    answer: string;
}

export interface HomePageProps {
    banners?: BannerItem[];
    categories?: ProgramCategory[];
    programs?: ProgramSummary[];
    recentDonors?: Array<{ name: string; detail: string }>;
    ledger?: TransparencyLedgerSummary;
    transparencySummary?: TransparencyLedgerSummary;
}

export interface ProgramIndexPageProps {
    categories?: ProgramCategory[];
    programs?: ProgramSummary[];
    initialCategory?: ProgramCategorySlug | 'semua';
}

export interface ProgramShowPageProps {
    program?: ProgramDetail;
    relatedPrograms?: ProgramSummary[];
}

export interface DonationStatusPageProps {
    receipt?: PublicDonationReceipt;
    paymentChannels?: PaymentChannelOption[];
}

export interface DonationLookupPageProps {
    initialInvoiceNo?: string;
}

export interface ActivityPageProps {
    receipts?: PublicDonationReceipt[];
}

export interface TransparencyPageProps {
    ledger?: TransparencyLedgerSummary;
}

export interface AboutPageProps {
    foundation?: FoundationIdentity;
    faqs?: FaqItem[];
}

export interface ContactPageProps {
    foundation?: FoundationIdentity;
}

export interface FaqPageProps {
    faqs?: FaqItem[];
}

export interface TermsPageProps {
    foundation?: FoundationIdentity;
}

export interface PrivacyPageProps {
    foundation?: FoundationIdentity;
}

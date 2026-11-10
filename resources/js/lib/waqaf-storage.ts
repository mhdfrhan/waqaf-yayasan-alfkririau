import type {
    DonationStatus,
    PaymentChannelCode,
    PublicDonationReceipt,
    AkadType,
} from '@/types/waqaf';

const STORAGE_KEY = 'waqaf_mock_donations_v1';

interface StoredDonationRecord {
    receipt: PublicDonationReceipt;
    normalizedPhone: string;
}

export function normalizeIndonesianPhone(raw: string): string {
    const digits = raw.replace(/\D+/g, '');

    if (digits.startsWith('62')) {
        return `0${digits.slice(2)}`;
    }

    if (digits.startsWith('8')) {
        return `0${digits}`;
    }

    return digits;
}

export function isValidIndonesianPhone(raw: string): boolean {
    const normalized = normalizeIndonesianPhone(raw);

    return /^08\d{7,13}$/.test(normalized);
}

const SEEDED_RECORDS: StoredDonationRecord[] = [];

function readStoredRecords(): StoredDonationRecord[] {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (!raw) {
            window.sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(SEEDED_RECORDS),
            );

            return SEEDED_RECORDS;
        }

        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) {
            return SEEDED_RECORDS;
        }

        const validRecords = parsed.filter(
            (item): item is StoredDonationRecord =>
                typeof item === 'object' &&
                item !== null &&
                'receipt' in item &&
                'normalizedPhone' in item &&
                !String(item.receipt?.paymentCode || '').includes(
                    'ID.CO.ALFIKRI',
                ),
        );

        const merged = [...validRecords];
        for (const seed of SEEDED_RECORDS) {
            const exists = merged.some(
                (item) => item.receipt.publicCode === seed.receipt.publicCode,
            );
            if (!exists) {
                merged.push(seed);
            }
        }

        return merged;
    } catch {
        return SEEDED_RECORDS;
    }
}

function writeStoredRecords(records: StoredDonationRecord[]): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
        // Ignore sessionStorage quota or privacy mode errors safely
    }
}

export interface CreateMockDonationInput {
    programSlug: string;
    programTitle: string;
    akadType: AkadType;
    donorName: string;
    hideDonorName: boolean;
    phone: string;
    onBehalfOf?: string;
    prayer?: string;
    baseAmount: number;
    feeAmount: number;
    feeCoveredByDonor: boolean;
    paymentChannelCode: PaymentChannelCode;
    expiryMinutes: number;
}

function generatePaymentCode(
    channelCode: PaymentChannelCode,
    sequenceSuffix: string,
): string {
    switch (channelCode) {
        case 'qris':
            return `00020101021226610014ID.CO.ALFIKRI.WWW01189360050300${sequenceSuffix}`;
        case 'va_bsi':
            return `9008812611${sequenceSuffix}`;
        case 'va_muamalat':
            return `1478812611${sequenceSuffix}`;
    }
}

export function saveMockDonation(
    input: CreateMockDonationInput,
): PublicDonationReceipt {
    const records = readStoredRecords();
    const numericSuffix = String(100105 + records.length).slice(-6);
    const publicCode = `01J9AF${numericSuffix}`;
    const invoiceNo = `AF-2611-${numericSuffix}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + input.expiryMinutes * 60 * 1000);

    const totalAmount = input.baseAmount;

    const trimmedOnBehalf = input.onBehalfOf?.trim();
    const trimmedPrayer = input.prayer?.trim();

    const receipt: PublicDonationReceipt = {
        publicCode,
        invoiceNo,
        programSlug: input.programSlug,
        programTitle: input.programTitle,
        akadType: input.akadType,
        donorDisplayName: input.hideDonorName
            ? 'Hamba Allah'
            : input.donorName.trim(),
        onBehalfOf: trimmedOnBehalf ? trimmedOnBehalf : undefined,
        prayer: trimmedPrayer ? trimmedPrayer : undefined,
        baseAmount: input.baseAmount,
        feeAmount: input.feeAmount,
        totalAmount,
        feeCoveredByDonor: input.feeCoveredByDonor,
        paymentChannelCode: input.paymentChannelCode,
        paymentCode: generatePaymentCode(
            input.paymentChannelCode,
            numericSuffix,
        ),
        status: 'pending',
        createdAtIso: now.toISOString(),
        expiresAtIso: expiresAt.toISOString(),
    };

    const nextRecords: StoredDonationRecord[] = [
        {
            receipt,
            normalizedPhone: normalizeIndonesianPhone(input.phone),
        },
        ...records,
    ];

    writeStoredRecords(nextRecords);

    return receipt;
}

export function getMockDonationByCode(
    publicCode: string,
): PublicDonationReceipt | undefined {
    const normalizedCode = publicCode.trim().toUpperCase();
    const records = readStoredRecords();

    const found = records.find(
        (item) => item.receipt.publicCode.toUpperCase() === normalizedCode,
    );

    return found?.receipt;
}

export function updateMockDonationStatus(
    publicCode: string,
    nextStatus: DonationStatus,
): PublicDonationReceipt | undefined {
    const normalizedCode = publicCode.trim().toUpperCase();
    const records = readStoredRecords();
    let updatedReceipt: PublicDonationReceipt | undefined;

    const nextRecords = records.map((item) => {
        if (item.receipt.publicCode.toUpperCase() !== normalizedCode) {
            return item;
        }

        const nowIso = new Date().toISOString();
        const suffix = item.receipt.invoiceNo.split('-').pop() ?? '000100';

        const updated: PublicDonationReceipt = {
            ...item.receipt,
            status: nextStatus,
            paidAtIso:
                nextStatus === 'paid'
                    ? (item.receipt.paidAtIso ?? nowIso)
                    : undefined,
            certificateCode:
                nextStatus === 'paid' && item.receipt.akadType === 'wakaf'
                    ? (item.receipt.certificateCode ??
                      `SAW/BW-AF/2026/${suffix}`)
                    : undefined,
            expiresAtIso:
                nextStatus === 'pending'
                    ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
                    : item.receipt.expiresAtIso,
        };

        updatedReceipt = updated;

        return {
            ...item,
            receipt: updated,
        };
    });

    if (updatedReceipt) {
        writeStoredRecords(nextRecords);
    }

    return updatedReceipt;
}

export function findMockDonationByInvoiceAndPhone(
    invoiceNo: string,
    phone: string,
): PublicDonationReceipt | undefined {
    const cleanedInvoice = invoiceNo.trim().toUpperCase();
    const cleanedPhone = normalizeIndonesianPhone(phone);

    if (!cleanedInvoice || !cleanedPhone) {
        return undefined;
    }

    const records = readStoredRecords();
    const matched = records.find(
        (item) =>
            item.receipt.invoiceNo.toUpperCase() === cleanedInvoice &&
            item.normalizedPhone === cleanedPhone,
    );

    return matched?.receipt;
}

export function getAllMockDonations(): PublicDonationReceipt[] {
    return readStoredRecords().map((item) => item.receipt);
}

export function updateMockDonationDetails(
    publicCode: string,
    patch: Partial<PublicDonationReceipt>,
): PublicDonationReceipt[] {
    const normalizedCode = publicCode.trim().toUpperCase();
    const records = readStoredRecords();

    const nextRecords = records.map((item) => {
        if (item.receipt.publicCode.toUpperCase() !== normalizedCode) {
            return item;
        }

        const nextAmount = patch.baseAmount ?? item.receipt.baseAmount;
        const nextStatus = patch.status ?? item.receipt.status;
        const nextAkad = patch.akadType ?? item.receipt.akadType;
        const suffix = item.receipt.invoiceNo.split('-').pop() ?? '000100';

        return {
            ...item,
            receipt: {
                ...item.receipt,
                ...patch,
                baseAmount: nextAmount,
                totalAmount: nextAmount,
                status: nextStatus,
                akadType: nextAkad,
                paidAtIso:
                    nextStatus === 'paid'
                        ? (item.receipt.paidAtIso ?? new Date().toISOString())
                        : undefined,
                certificateCode:
                    nextStatus === 'paid' && nextAkad === 'wakaf'
                        ? (item.receipt.certificateCode ??
                          `SAW/BW-AF/2026/${suffix}`)
                        : undefined,
            },
        };
    });

    writeStoredRecords(nextRecords);
    return nextRecords.map((item) => item.receipt);
}

export function deleteMockDonation(
    publicCode: string,
): PublicDonationReceipt[] {
    const normalizedCode = publicCode.trim().toUpperCase();
    const records = readStoredRecords();
    const nextRecords = records.filter(
        (item) => item.receipt.publicCode.toUpperCase() !== normalizedCode,
    );
    writeStoredRecords(nextRecords);
    return nextRecords.map((item) => item.receipt);
}

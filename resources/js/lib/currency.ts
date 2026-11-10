import type { PaymentChannelOption } from '@/types/waqaf';

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
});

export function formatRupiah(amount: number): string {
    if (!Number.isFinite(amount)) {
        return 'Rp 0';
    }

    return rupiahFormatter
        .format(Math.max(0, Math.round(amount)))
        .replace(/\u00a0/g, ' ');
}

export function formatNumberId(value: number): string {
    if (!Number.isFinite(value)) {
        return '0';
    }

    return numberFormatter.format(Math.max(0, Math.round(value)));
}

export function formatCompactRupiah(amount: number): string {
    if (!Number.isFinite(amount) || amount <= 0) {
        return 'Rp 0';
    }

    if (amount >= 1_000_000_000) {
        const billions = amount / 1_000_000_000;
        const formatted = billions.toLocaleString('id-ID', {
            maximumFractionDigits: 2,
            minimumFractionDigits: billions % 1 === 0 ? 0 : 1,
        });

        return `Rp ${formatted} M`;
    }

    if (amount >= 1_000_000) {
        const millions = amount / 1_000_000;
        const formatted = millions.toLocaleString('id-ID', {
            maximumFractionDigits: 1,
            minimumFractionDigits: millions % 1 === 0 ? 0 : 1,
        });

        return `Rp ${formatted} Jt`;
    }

    return formatRupiah(amount);
}

export function parseDigitsToNumber(raw: string): number {
    const cleaned = raw.replace(/\D+/g, '');

    if (!cleaned) {
        return 0;
    }

    const parsed = Number.parseInt(cleaned, 10);

    return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateChannelFee(
    baseAmount: number,
    channel: PaymentChannelOption,
): number {
    if (baseAmount <= 0) {
        return 0;
    }

    if (channel.feeType === 'flat') {
        return Math.round(channel.feeValue);
    }

    return Math.round((baseAmount * channel.feeValue) / 100);
}

export function calculateProgressPercent(
    collectedAmount: number,
    targetAmount: number | null,
): number {
    if (!targetAmount || targetAmount <= 0) {
        return 100;
    }

    const raw = (collectedAmount / targetAmount) * 100;

    return Math.min(100, Math.max(0, Math.round(raw)));
}

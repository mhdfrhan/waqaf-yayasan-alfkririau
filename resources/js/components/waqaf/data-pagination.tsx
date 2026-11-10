import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DataPaginationProps {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    pageSizeOptions?: number[];
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    itemLabel?: string;
}

export function DataPagination({
    currentPage,
    totalItems,
    pageSize,
    pageSizeOptions = [10, 25, 50],
    onPageChange,
    onPageSizeChange,
    itemLabel = 'data',
}: DataPaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endItem = Math.min(totalItems, safePage * pageSize);

    return (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
                <span className="tabular-nums">
                    Menampilkan{' '}
                    <strong className="font-semibold text-[#10325E]">
                        {startItem}–{endItem}
                    </strong>{' '}
                    dari{' '}
                    <strong className="font-semibold text-[#10325E]">
                        {totalItems}
                    </strong>{' '}
                    {itemLabel}
                </span>

                {onPageSizeChange && (
                    <div className="flex items-center gap-1.5">
                        <label
                            htmlFor={`page-size-${itemLabel}`}
                            className="text-slate-500"
                        >
                            Baris:
                        </label>
                        <select
                            id={`page-size-${itemLabel}`}
                            value={pageSize}
                            onChange={(e) => {
                                onPageSizeChange(Number(e.target.value));
                                onPageChange(1);
                            }}
                            className="h-8 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2 text-xs font-semibold text-[#10325E] tabular-nums focus:border-[#286119] focus:outline-hidden"
                        >
                            {pageSizeOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt} / hal
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => onPageChange(safePage - 1)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] disabled:cursor-not-allowed disabled:opacity-45"
                >
                    <ChevronLeftIcon className="size-3.5" />
                    <span>Sebelumnya</span>
                </button>

                <span className="px-2 font-semibold text-[#10325E] tabular-nums">
                    Hal. {safePage} / {totalPages}
                </span>

                <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => onPageChange(safePage + 1)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] transition hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] disabled:cursor-not-allowed disabled:opacity-45"
                >
                    <span>Berikutnya</span>
                    <ChevronRightIcon className="size-3.5" />
                </button>
            </div>
        </div>
    );
}

export function paginateItems<T>(
    items: T[],
    currentPage: number,
    pageSize: number,
): T[] {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
}

export function rankTopBuckets<T>(
    items: T[],
    getKey: (item: T) => string,
    getValue: (item: T) => number,
    maxBuckets = 5,
): Array<{
    label: string;
    amount: number;
    count: number;
    sharePercent: number;
    isOthers?: boolean;
}> {
    const map = new Map<string, { amount: number; count: number }>();
    let grandTotal = 0;

    for (const item of items) {
        const key = getKey(item).trim() || 'Lainnya';
        const val = getValue(item);
        grandTotal += val;
        const prev = map.get(key) ?? { amount: 0, count: 0 };
        prev.amount += val;
        prev.count += 1;
        map.set(key, prev);
    }

    const sorted = Array.from(map.entries())
        .map(([label, stats]) => ({
            label,
            amount: stats.amount,
            count: stats.count,
            sharePercent:
                grandTotal > 0
                    ? Math.round((stats.amount / grandTotal) * 100)
                    : 0,
        }))
        .sort((a, b) => b.amount - a.amount);

    if (sorted.length <= maxBuckets) {
        return sorted;
    }

    const top = sorted.slice(0, maxBuckets);
    const rest = sorted.slice(maxBuckets);
    const restAmount = rest.reduce((s, r) => s + r.amount, 0);
    const restCount = rest.reduce((s, r) => s + r.count, 0);

    return [
        ...top,
        {
            label: `${rest.length} Unit / Program Lainnya`,
            amount: restAmount,
            count: restCount,
            sharePercent:
                grandTotal > 0
                    ? Math.max(1, Math.round((restAmount / grandTotal) * 100))
                    : 0,
            isOthers: true,
        },
    ];
}

export function formatScaleBadgeClass(isUrgent: boolean): string {
    return cn(
        'rounded-md px-2 py-0.5 text-[11px] font-semibold',
        isUrgent
            ? 'bg-amber-100 text-amber-900'
            : 'bg-[#F2F9EC] text-[#286119]',
    );
}

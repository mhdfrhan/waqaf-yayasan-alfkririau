import {
    BookOpenCheckIcon,
    Building2Icon,
    FlameIcon,
    HeartHandshakeIcon,
    LayoutGridIcon,
    StoreIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ComponentType } from 'react';
import { cn } from '@/lib/utils';
import type { ProgramCategory, ProgramCategorySlug } from '@/types/waqaf';

interface CategoryTabsProps {
    categories: ProgramCategory[];
    activeCategory: ProgramCategorySlug | 'semua';
    onSelect: (slug: ProgramCategorySlug | 'semua') => void;
    countsByCategory?: Partial<Record<ProgramCategorySlug | 'semua', number>>;
}

const CATEGORY_ICON_MAP: Record<
    ProgramCategorySlug | 'semua',
    {
        icon: ComponentType<{ className?: string }>;
        shortDesc: string;
    }
> = {
    semua: {
        icon: LayoutGridIcon,
        shortDesc: 'Seluruh program aktif',
    },
    mendesak: {
        icon: FlameIcon,
        shortDesc: 'Kebutuhan prioritas',
    },
    'infrastruktur-green-school': {
        icon: Building2Icon,
        shortDesc: 'Kelas, masjid & lab',
    },
    'pendidikan-quran': {
        icon: BookOpenCheckIcon,
        shortDesc: 'Mushaf & halaqah',
    },
    'wakaf-produktif': {
        icon: StoreIcon,
        shortDesc: 'Amal usaha abadi',
    },
    'infaq-sosial': {
        icon: HeartHandshakeIcon,
        shortDesc: 'Beasiswa & dakwah',
    },
};

export function CategoryTabs({
    categories,
    activeCategory,
    onSelect,
    countsByCategory,
}: CategoryTabsProps) {
    const shouldReduceMotion = useReducedMotion();

    const allCards: Array<{
        slug: ProgramCategorySlug | 'semua';
        label: string;
    }> = [
        { slug: 'semua', label: 'Semua Program' },
        ...categories.map((category) => ({
            slug: category.slug,
            label: category.shortLabel,
        })),
    ];

    return (
        <div
            role="tablist"
            aria-label="Pilih kategori program wakaf dan infaq"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
            {allCards.map((card) => {
                const isSelected = activeCategory === card.slug;
                const count = countsByCategory?.[card.slug];
                const meta = CATEGORY_ICON_MAP[card.slug];
                const IconComponent = meta.icon;

                return (
                    <motion.button
                        key={card.slug}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                        whileTap={
                            shouldReduceMotion ? undefined : { scale: 0.98 }
                        }
                        onClick={() => onSelect(card.slug)}
                        className={cn(
                            'group relative flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:ring-offset-2 focus-visible:outline-hidden',
                            isSelected
                                ? 'border-[#0B2216] bg-[#0B2216] text-white'
                                : 'border-slate-200 bg-white hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:shadow-[0_8px_22px_rgba(40,97,25,0.06)]',
                        )}
                    >
                        <div className="flex w-full items-center justify-between gap-2">
                            <span
                                className={cn(
                                    'flex size-9 items-center justify-center rounded-lg border transition-colors',
                                    isSelected
                                        ? 'border-white/20 bg-white/15 text-[#A5D27F]'
                                        : 'border-slate-200 bg-[#F2F9EC] text-[#286119] group-hover:border-[#4F9A2A]/30 group-hover:bg-white',
                                )}
                            >
                                <IconComponent className="size-4" />
                            </span>

                            {typeof count === 'number' && (
                                <span
                                    className={cn(
                                        'rounded-md px-2 py-0.5 text-xs font-bold tabular-nums transition-colors',
                                        isSelected
                                            ? 'bg-white/15 text-white'
                                            : 'bg-slate-100 text-slate-600 group-hover:bg-white group-hover:text-[#286119]',
                                    )}
                                >
                                    {count}
                                </span>
                            )}
                        </div>

                        <div className="mt-3">
                            <p
                                className={cn(
                                    'font-display line-clamp-1 text-xs font-bold transition-colors sm:text-sm',
                                    isSelected
                                        ? 'text-white'
                                        : 'text-[#10325E] group-hover:text-[#286119]',
                                )}
                            >
                                {card.label}
                            </p>
                            <p
                                className={cn(
                                    'mt-0.5 line-clamp-1 text-xs transition-colors',
                                    isSelected
                                        ? 'text-[#A5D27F]'
                                        : 'text-slate-500',
                                )}
                            >
                                {meta.shortDesc}
                            </p>
                        </div>
                    </motion.button>
                );
            })}
        </div>
    );
}

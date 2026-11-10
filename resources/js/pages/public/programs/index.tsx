import { Head, usePage } from '@inertiajs/react';
import { SearchIcon, XIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CategoryTabs } from '@/components/waqaf/category-tabs';
import { AnimatedProgramGrid } from '@/components/waqaf/animated-program-grid';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import {
    DataPagination,
    paginateItems,
} from '@/components/waqaf/data-pagination';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { MOCK_PROGRAM_SUMMARIES, PROGRAM_CATEGORIES } from '@/data/mock-waqaf';
import { calculateProgressPercent } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type {
    AkadType,
    ProgramCategorySlug,
    ProgramIndexPageProps,
} from '@/types/waqaf';

type SortOption = 'prioritas' | 'terbaru' | 'hampir-tercapai';

function parseCategoryFromUrl(url: string): ProgramCategorySlug | 'semua' {
    const queryString = url.split('?')[1] ?? '';
    const params = new URLSearchParams(queryString);
    const raw = params.get('kategori');

    const validSlugs: ProgramCategorySlug[] = [
        'mendesak',
        'infrastruktur-green-school',
        'pendidikan-quran',
        'wakaf-produktif',
        'infaq-sosial',
    ];

    if (raw && validSlugs.includes(raw as ProgramCategorySlug)) {
        return raw as ProgramCategorySlug;
    }

    return 'semua';
}

export default function ProgramIndexPage({
    categories = PROGRAM_CATEGORIES,
    programs = MOCK_PROGRAM_SUMMARIES,
    initialCategory,
}: ProgramIndexPageProps) {
    const { url } = usePage();
    const [activeCategory, setActiveCategory] = useState<
        ProgramCategorySlug | 'semua'
    >(() => initialCategory ?? parseCategoryFromUrl(url));
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedAkad, setSelectedAkad] = useState<'semua' | AkadType>(
        'semua',
    );
    const [sortBy, setSortBy] = useState<SortOption>('prioritas');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(9);

    const handleCategoryChange = (slug: ProgramCategorySlug | 'semua') => {
        setActiveCategory(slug);
        setCurrentPage(1);
        if (typeof window !== 'undefined') {
            const nextUrl = new URL(window.location.href);
            if (slug === 'semua') {
                nextUrl.searchParams.delete('kategori');
            } else {
                nextUrl.searchParams.set('kategori', slug);
            }
            window.history.replaceState({}, '', nextUrl.toString());
        }
    };

    const countsByCategory = useMemo(() => {
        const counts: Partial<Record<ProgramCategorySlug | 'semua', number>> = {
            semua: programs.length,
        };
        for (const category of categories) {
            counts[category.slug] = programs.filter(
                (item) => item.categorySlug === category.slug,
            ).length;
        }

        return counts;
    }, [categories, programs]);

    const filteredPrograms = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();

        const matched = programs.filter((program) => {
            if (
                activeCategory !== 'semua' &&
                program.categorySlug !== activeCategory
            ) {
                return false;
            }

            if (selectedAkad !== 'semua' && program.akadType !== selectedAkad) {
                return false;
            }

            if (normalizedQuery) {
                const haystack =
                    `${program.title} ${program.beneficiaryUnit} ${program.summary}`.toLowerCase();

                return haystack.includes(normalizedQuery);
            }

            return true;
        });

        return [...matched].sort((a, b) => {
            if (sortBy === 'prioritas') {
                if (a.isUrgent !== b.isUrgent) {
                    return a.isUrgent ? -1 : 1;
                }

                return b.collectedAmount - a.collectedAmount;
            }

            if (sortBy === 'hampir-tercapai') {
                const progressA = calculateProgressPercent(
                    a.collectedAmount,
                    a.targetAmount,
                );
                const progressB = calculateProgressPercent(
                    b.collectedAmount,
                    b.targetAmount,
                );

                return progressB - progressA;
            }

            return b.id.localeCompare(a.id);
        });
    }, [activeCategory, programs, searchQuery, selectedAkad, sortBy]);

    const pagedPrograms = useMemo(
        () => paginateItems(filteredPrograms, currentPage, pageSize),
        [filteredPrograms, currentPage, pageSize],
    );

    const resetFilters = () => {
        handleCategoryChange('semua');
        setSearchQuery('');
        setSelectedAkad('semua');
        setSortBy('prioritas');
    };

    return (
        <>
            <Head title="Katalog Program Wakaf & Infaq" />

            <PageHeaderBanner
                title="Katalog Program Wakaf & Infaq"
                description="Telusuri program wakaf sarana pendidikan Islamic Green School, pengadaan mushaf tahfidz, wakaf produktif, dan infaq beasiswa siswa di lingkungan Yayasan Wakaf Islam Al-Fikri Riau."
            />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mt-8">
                    <CategoryTabs
                        categories={categories}
                        activeCategory={activeCategory}
                        onSelect={handleCategoryChange}
                        countsByCategory={countsByCategory}
                    />
                </div>

                <div className="mt-6 flex flex-col gap-4 border-b border-[var(--waqaf-border)] pb-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative w-full lg:max-w-md">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--waqaf-ink-muted)]" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Cari nama program atau unit sekolah..."
                            aria-label="Cari program wakaf atau infaq"
                            className="h-10 w-full rounded-lg border border-[var(--waqaf-border-strong)] bg-white pr-9 pl-10 text-sm text-[var(--waqaf-ink)] placeholder:text-[var(--waqaf-ink-muted)] focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Bersihkan kata kunci pencarian"
                                className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-[var(--waqaf-ink-muted)] hover:text-[var(--waqaf-ink)]"
                            >
                                <XIcon className="size-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div
                            role="group"
                            aria-label="Filter jenis akad"
                            className="inline-flex rounded-lg border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-1"
                        >
                            {(
                                [
                                    { value: 'semua', label: 'Semua Akad' },
                                    { value: 'wakaf', label: 'Wakaf' },
                                    { value: 'infaq', label: 'Infaq' },
                                ] as const
                            ).map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        setSelectedAkad(option.value)
                                    }
                                    className={cn(
                                        'cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                                        selectedAkad === option.value
                                            ? 'bg-white text-[var(--waqaf-accent)] shadow-2xs'
                                            : 'text-[var(--waqaf-ink-muted)] hover:text-[var(--waqaf-ink)]',
                                    )}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        <div className="w-44">
                            <SearchableSelect
                                value={sortBy}
                                onChange={(val) => setSortBy(val as SortOption)}
                                options={[
                                    { value: 'prioritas', label: 'Prioritas' },
                                    {
                                        value: 'hampir-tercapai',
                                        label: 'Hampir Tercapai',
                                    },
                                    { value: 'terbaru', label: 'Terbaru' },
                                ]}
                                searchPlaceholder="Cari urutan..."
                                aria-label="Urutkan program"
                            />
                        </div>
                    </div>
                </div>

                {filteredPrograms.length === 0 ? (
                    <div className="my-12 rounded-xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-10 text-center">
                        <h2 className="font-display text-lg font-bold text-[var(--waqaf-ink)]">
                            Program tidak ditemukan
                        </h2>
                        <p className="mt-1 text-sm text-[var(--waqaf-ink-muted)]">
                            Tidak ada program yang cocok dengan pencarian atau
                            kombinasi filter yang dipilih.
                        </p>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--waqaf-border-strong)] bg-white px-4 text-sm font-semibold text-[var(--waqaf-ink)] hover:border-[var(--waqaf-ink)]"
                        >
                            Atur ulang filter
                        </button>
                    </div>
                ) : (
                    <div className="mt-8 space-y-6">
                        <AnimatedProgramGrid programs={pagedPrograms} />
                        <DataPagination
                            currentPage={currentPage}
                            totalItems={filteredPrograms.length}
                            pageSize={pageSize}
                            pageSizeOptions={[9, 18, 36]}
                            onPageChange={setCurrentPage}
                            onPageSizeChange={setPageSize}
                            itemLabel="program"
                        />
                    </div>
                )}
            </div>
        </>
    );
}

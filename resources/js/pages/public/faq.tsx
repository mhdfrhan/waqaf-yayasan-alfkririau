import { Head, Link } from '@inertiajs/react';
import { ChevronDownIcon, SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { MOCK_FAQS } from '@/data/mock-waqaf';
import { cn } from '@/lib/utils';
import type { FaqItem, FaqPageProps } from '@/types/waqaf';

type FaqFilter = 'semua' | FaqItem['category'];

const FAQ_CATEGORIES: Array<{ id: FaqFilter; label: string }> = [
    { id: 'semua', label: 'Semua Topik' },
    { id: 'wakaf-infaq', label: 'Akad Wakaf & Infaq' },
    { id: 'pembayaran', label: 'Pembayaran & Verifikasi' },
    { id: 'privasi-bukti', label: 'Privasi, Akun & Sertifikat' },
];

export default function FaqPage({ faqs = MOCK_FAQS }: FaqPageProps) {
    const [activeCategory, setActiveCategory] = useState<FaqFilter>('semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [openIds, setOpenIds] = useState<Record<string, boolean>>({
        'faq-01': true,
        'faq-02': true,
    });

    const filteredFaqs = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();

        return faqs.filter((item) => {
            if (
                activeCategory !== 'semua' &&
                item.category !== activeCategory
            ) {
                return false;
            }
            if (keyword) {
                return (
                    item.question.toLowerCase().includes(keyword) ||
                    item.answer.toLowerCase().includes(keyword)
                );
            }
            return true;
        });
    }, [activeCategory, faqs, searchQuery]);

    return (
        <>
            <Head title="Tanya Jawab (FAQ) Wakaf & Infaq" />

            <PageHeaderBanner
                title="Tanya Jawab Seputar Wakaf & Infaq"
                description="Jawaban ringkas mengenai pemisahan pokok wakaf, pembayaran otomatis QRIS/Virtual Account, dan pencetakan Sertifikat Apresiasi Wakaf."
                maxWidthClassName="max-w-4xl"
            />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <MotionReveal delay={0.04}>
                    <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div
                            role="tablist"
                            aria-label="Filter kategori pertanyaan"
                            className="flex flex-wrap gap-2"
                        >
                            {FAQ_CATEGORIES.map((cat) => {
                                const selected = activeCategory === cat.id;

                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={selected}
                                        onClick={() =>
                                            setActiveCategory(cat.id)
                                        }
                                        className={cn(
                                            'cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
                                            selected
                                                ? 'border-[var(--waqaf-accent)] bg-[var(--waqaf-accent-soft)] text-[var(--waqaf-accent)]'
                                                : 'border-[var(--waqaf-border-strong)] bg-white text-[var(--waqaf-ink-muted)] hover:text-[var(--waqaf-ink)]',
                                        )}
                                    >
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full sm:w-64">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--waqaf-ink-muted)]" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari kata kunci..."
                                aria-label="Cari pertanyaan di FAQ"
                                className="h-10 w-full rounded-xl border border-[var(--waqaf-border-strong)] bg-white pr-3.5 pl-10 text-xs text-[var(--waqaf-ink)] focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                            />
                        </div>
                    </div>
                </MotionReveal>

                <div className="mt-6 space-y-3">
                    {filteredFaqs.length === 0 ? (
                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-10 text-center">
                            <p className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                Pertanyaan tidak ditemukan
                            </p>
                            <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                                Coba pilih kategori Semua Topik atau gunakan
                                kata kunci seperti QRIS, Sertifikat, atau Hamba
                                Allah.
                            </p>
                        </div>
                    ) : (
                        filteredFaqs.map((faq) => {
                            const isOpen = Boolean(openIds[faq.id]);

                            return (
                                <Collapsible
                                    key={faq.id}
                                    open={isOpen}
                                    onOpenChange={(next) =>
                                        setOpenIds((prev) => ({
                                            ...prev,
                                            [faq.id]: next,
                                        }))
                                    }
                                    className="group rounded-2xl border border-slate-200 bg-white px-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/80"
                                >
                                    <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-semibold text-[#10325E] transition-colors group-hover:text-[#286119]">
                                        <span className="text-sm sm:text-base">
                                            {faq.question}
                                        </span>
                                        <ChevronDownIcon
                                            className={cn(
                                                'size-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:text-[#286119]',
                                                isOpen && 'rotate-180',
                                            )}
                                        />
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="border-t border-slate-100 py-4 text-sm leading-relaxed text-slate-600 transition-colors group-hover:border-[#4F9A2A]/20">
                                        {faq.answer}
                                    </CollapsibleContent>
                                </Collapsible>
                            );
                        })
                    )}
                </div>

                <div className="mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-6 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                            Masih memiliki pertanyaan khusus mengenai wakaf?
                        </h2>
                        <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                            Tim sekretariat Badan Wakaf Al-Fikri siap membantu
                            Anda.
                        </p>
                    </div>
                    <Link
                        href="/kontak"
                        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[var(--waqaf-accent)] px-5 text-xs font-semibold text-white hover:bg-[var(--waqaf-accent-hover)]"
                    >
                        Hubungi Sekretariat
                    </Link>
                </div>
            </div>
        </>
    );
}

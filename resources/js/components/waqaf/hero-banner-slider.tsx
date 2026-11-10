import { Link } from '@inertiajs/react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { BannerItem } from '@/types/waqaf';

interface HeroBannerSliderProps {
    banners: BannerItem[];
    autoPlayIntervalMs?: number;
}

function BannerImage({ banner }: { banner: BannerItem }) {
    const image = (
        <img
            src={banner.imageUrl}
            alt={banner.imageAlt}
            className="size-full object-cover"
            draggable={false}
        />
    );

    if (!banner.linkUrl) {
        return image;
    }

    if (/^https?:\/\//.test(banner.linkUrl)) {
        return (
            <a
                href={banner.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block size-full focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden focus-visible:ring-inset"
            >
                {image}
            </a>
        );
    }

    return (
        <Link
            href={banner.linkUrl}
            className="block size-full focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden focus-visible:ring-inset"
        >
            {image}
        </Link>
    );
}

export function HeroBannerSlider({
    banners,
    autoPlayIntervalMs = 5000,
}: HeroBannerSliderProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const shouldReduceMotion = useReducedMotion();
    const total = banners.length;

    useEffect(() => {
        if (total <= 1 || isPaused || shouldReduceMotion) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % total);
        }, autoPlayIntervalMs);

        return () => window.clearInterval(timer);
    }, [autoPlayIntervalMs, isPaused, shouldReduceMotion, total]);

    if (total === 0) {
        return null;
    }

    const current = banners[activeIndex] ?? banners[0];

    return (
        <section
            aria-roledescription="carousel"
            aria-label="Banner program wakaf dan infaq"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
        >
            <div className="group relative aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:aspect-[16/7]">
                <AnimatePresence initial={false}>
                    <motion.div
                        key={current.id}
                        initial={shouldReduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'easeInOut' }}
                        className="absolute inset-0"
                    >
                        <BannerImage banner={current} />
                    </motion.div>
                </AnimatePresence>

                {total > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={() =>
                                setActiveIndex(
                                    (prev) => (prev - 1 + total) % total,
                                )
                            }
                            aria-label="Banner sebelumnya"
                            className="absolute top-1/2 left-3 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#10325E] opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100 sm:inline-flex"
                        >
                            <ChevronLeftIcon className="size-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setActiveIndex((prev) => (prev + 1) % total)
                            }
                            aria-label="Banner berikutnya"
                            className="absolute top-1/2 right-3 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#10325E] opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100 sm:inline-flex"
                        >
                            <ChevronRightIcon className="size-5" />
                        </button>
                    </>
                )}
            </div>

            {total > 1 && (
                <div
                    role="tablist"
                    aria-label="Pilih banner"
                    className="mt-3 flex items-center justify-center gap-2"
                >
                    {banners.map((banner, idx) => {
                        const active = idx === activeIndex;

                        return (
                            <button
                                key={banner.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                aria-label={`Tampilkan banner ${idx + 1}`}
                                onClick={() => setActiveIndex(idx)}
                                className={cn(
                                    'h-2 cursor-pointer rounded-full transition-all duration-300',
                                    active
                                        ? 'w-8 bg-[#286119]'
                                        : 'w-2 bg-slate-300 hover:bg-slate-400',
                                )}
                            />
                        );
                    })}
                </div>
            )}
        </section>
    );
}

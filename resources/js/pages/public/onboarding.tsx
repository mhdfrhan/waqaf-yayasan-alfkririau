import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    AwardIcon,
    BookOpenCheckIcon,
    Building2Icon,
    HeartHandshakeIcon,
    QrCodeIcon,
    StoreIcon,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import { cn } from '@/lib/utils';
import type { ProgramCategorySlug } from '@/types/waqaf';

const TOTAL_STEPS = 4;

const INTENT_TILES: Array<{
    slug: ProgramCategorySlug;
    title: string;
    note: string;
    icon: typeof Building2Icon;
}> = [
    {
        slug: 'mendesak',
        title: 'Masjid & ruang belajar',
        note: 'Wakaf sarana',
        icon: Building2Icon,
    },
    {
        slug: 'pendidikan-quran',
        title: 'Mushaf & tahfidz',
        note: 'Wakaf Al-Quran',
        icon: BookOpenCheckIcon,
    },
    {
        slug: 'wakaf-produktif',
        title: 'Wakaf produktif',
        note: 'Amal usaha',
        icon: StoreIcon,
    },
    {
        slug: 'infaq-sosial',
        title: 'Beasiswa santri',
        note: 'Infaq UPZ',
        icon: HeartHandshakeIcon,
    },
];

const FLOW_ROWS = [
    { icon: HeartHandshakeIcon, title: 'Pilih paket wakaf' },
    { icon: QrCodeIcon, title: 'Bayar via QRIS atau VA' },
    { icon: AwardIcon, title: 'Terima sertifikat wakaf' },
] as const;

export default function OnboardingPage() {
    const shouldReduceMotion = useReducedMotion();
    const [step, setStep] = useState<number>(1);
    const [direction, setDirection] = useState<1 | -1>(1);
    const [selectedCategory, setSelectedCategory] =
        useState<ProgramCategorySlug>('mendesak');

    const goToStep = (nextStep: number) => {
        if (nextStep < 1 || nextStep > TOTAL_STEPS) {
            return;
        }
        setDirection(nextStep > step ? 1 : -1);
        setStep(nextStep);
    };

    return (
        <>
            <Head title="Selamat Datang di Badan Wakaf Al-Fikri" />

            <div className="waqaf-public font-body-public grid min-h-[100dvh] grid-cols-1 bg-white text-[#0F1F33] lg:grid-cols-2">
                {/* Panel salam: warna solid, tanpa gradasi */}
                <aside className="flex flex-col justify-between bg-[#0B2216] px-6 py-6 text-white sm:px-10 sm:py-8 lg:py-10">
                    <Link href="/" className="flex items-center gap-3">
                        <img
                            src="/assets/logo.webp"
                            alt="Logo Yayasan Wakaf Islam Al-Fikri Riau"
                            width={36}
                            height={36}
                            className="size-9 rounded-lg bg-white object-contain p-1"
                        />
                        <span className="font-display text-sm font-extrabold sm:text-base">
                            {FOUNDATION_IDENTITY.waqafBodyName}
                        </span>
                    </Link>

                    <div className="py-8 lg:py-0">
                        <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-3xl leading-loose font-bold text-[#A5D27F] sm:text-4xl lg:text-5xl"
                        >
                            السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
                        </p>
                        <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                            Assalamu'alaikum Warahmatullahi Wabarakatuh
                        </p>
                    </div>

                    <p className="hidden text-xs text-slate-400 lg:block">
                        {FOUNDATION_IDENTITY.name}
                    </p>
                </aside>

                {/* Konten langkah */}
                <div className="flex min-h-[60dvh] flex-col px-6 py-6 sm:px-10 sm:py-8 lg:min-h-0 lg:py-10">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            {step} / {TOTAL_STEPS}
                        </span>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-slate-500 hover:text-[#10325E]"
                        >
                            Lewati
                        </Link>
                    </div>

                    <div className="flex flex-1 items-center py-8">
                        <div className="w-full max-w-md">
                            <AnimatePresence mode="wait" custom={direction}>
                                <motion.div
                                    key={step}
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : {
                                                  opacity: 0,
                                                  x: direction > 0 ? 32 : -32,
                                              }
                                    }
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={
                                        shouldReduceMotion
                                            ? undefined
                                            : {
                                                  opacity: 0,
                                                  x: direction > 0 ? -32 : 32,
                                              }
                                    }
                                    transition={{
                                        duration: 0.3,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                >
                                    {step === 1 && (
                                        <div>
                                            <h1 className="font-display text-3xl leading-tight font-extrabold text-[#10325E] sm:text-4xl">
                                                Wakaf hari ini, manfaat
                                                sepanjang masa.
                                            </h1>
                                            <p className="mt-3 text-base text-slate-600">
                                                Wakaf dan infaq pendidikan
                                                Islamic Green School Al-Fikri
                                                Riau, tanpa wajib membuat akun.
                                            </p>
                                        </div>
                                    )}

                                    {step === 2 && (
                                        <div>
                                            <h2 className="font-display text-2xl font-extrabold text-[#10325E] sm:text-3xl">
                                                Amal apa yang ingin Anda
                                                tumbuhkan?
                                            </h2>
                                            <div className="mt-6 grid grid-cols-2 gap-3">
                                                {INTENT_TILES.map((tile) => {
                                                    const selected =
                                                        selectedCategory ===
                                                        tile.slug;
                                                    const IconComp = tile.icon;

                                                    return (
                                                        <button
                                                            key={tile.slug}
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedCategory(
                                                                    tile.slug,
                                                                )
                                                            }
                                                            className={cn(
                                                                'flex cursor-pointer flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-colors',
                                                                selected
                                                                    ? 'border-[#286119] bg-[#EFF7EA]'
                                                                    : 'border-slate-200 bg-white hover:border-slate-400',
                                                            )}
                                                        >
                                                            <IconComp
                                                                className={cn(
                                                                    'size-6',
                                                                    selected
                                                                        ? 'text-[#286119]'
                                                                        : 'text-slate-500',
                                                                )}
                                                            />
                                                            <span>
                                                                <span className="font-display block text-sm font-bold text-[#10325E]">
                                                                    {tile.title}
                                                                </span>
                                                                <span className="text-xs text-slate-500">
                                                                    {tile.note}
                                                                </span>
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {step === 3 && (
                                        <div>
                                            <h2 className="font-display text-2xl font-extrabold text-[#10325E] sm:text-3xl">
                                                Tiga langkah, selesai.
                                            </h2>
                                            <ul className="mt-6 flex flex-col gap-3">
                                                {FLOW_ROWS.map((row, idx) => (
                                                    <li
                                                        key={row.title}
                                                        className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"
                                                    >
                                                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#EFF7EA] text-[#286119]">
                                                            <row.icon className="size-5" />
                                                        </span>
                                                        <span className="font-display text-base font-bold text-[#10325E]">
                                                            <span className="mr-2 text-slate-400 tabular-nums">
                                                                {idx + 1}
                                                            </span>
                                                            {row.title}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {step === 4 && (
                                        <div>
                                            <h2 className="font-display text-2xl font-extrabold text-[#10325E] sm:text-3xl">
                                                Bismillah, siap memulai.
                                            </h2>
                                            <p className="mt-3 text-base text-slate-600">
                                                Lihat program sesuai pilihan
                                                Anda, atau masuk untuk menyimpan
                                                riwayat wakaf.
                                            </p>
                                            <div className="mt-7 flex flex-col gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        router.visit(
                                                            `/program?kategori=${selectedCategory}`,
                                                        )
                                                    }
                                                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3D7C20] px-6 text-sm font-semibold text-white transition hover:bg-[#286119] active:scale-[0.98]"
                                                >
                                                    <span>Lihat program</span>
                                                    <ArrowRightIcon className="size-4" />
                                                </button>
                                                <Link
                                                    href="/login"
                                                    className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 px-6 text-sm font-semibold text-[#10325E] transition hover:border-slate-500"
                                                >
                                                    Masuk atau daftar
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-1 gap-1.5">
                            {Array.from({ length: TOTAL_STEPS }).map(
                                (_, idx) => (
                                    <span
                                        key={idx}
                                        className="h-1 flex-1 overflow-hidden rounded-full bg-slate-200"
                                    >
                                        <motion.span
                                            className="block h-full bg-[#286119]"
                                            initial={false}
                                            animate={{
                                                width:
                                                    idx + 1 <= step
                                                        ? '100%'
                                                        : '0%',
                                            }}
                                            transition={{ duration: 0.3 }}
                                        />
                                    </span>
                                ),
                            )}
                        </div>

                        <div className="flex gap-2">
                            {step > 1 && (
                                <button
                                    type="button"
                                    onClick={() => goToStep(step - 1)}
                                    aria-label="Langkah sebelumnya"
                                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-slate-300 text-[#10325E] transition hover:border-slate-500"
                                >
                                    <ArrowLeftIcon className="size-4" />
                                </button>
                            )}
                            {step < TOTAL_STEPS && (
                                <button
                                    type="button"
                                    onClick={() => goToStep(step + 1)}
                                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#3D7C20] px-5 text-sm font-semibold text-white transition hover:bg-[#286119] active:scale-[0.98]"
                                >
                                    <span>Lanjut</span>
                                    <ArrowRightIcon className="size-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

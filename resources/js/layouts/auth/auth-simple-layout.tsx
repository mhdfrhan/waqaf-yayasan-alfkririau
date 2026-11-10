import { Link } from '@inertiajs/react';
import { AwardIcon, HistoryIcon, ShieldCheckIcon } from 'lucide-react';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="waqaf-public font-body-public grid min-h-[100dvh] grid-cols-1 bg-[#F8FAFC] text-[#0F1F33] lg:grid-cols-12">
            {/* Left Showcase Panel (Desktop) */}
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B2216] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
                <div
                    className="waqaf-hero-glow pointer-events-none absolute inset-0"
                    aria-hidden="true"
                />
                <div
                    className="waqaf-pattern pointer-events-none absolute inset-0 opacity-[0.06]"
                    aria-hidden="true"
                />

                <div className="relative z-10">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-3 rounded-xl py-1"
                    >
                        <img
                            src="/assets/logo.webp"
                            alt="Logo Yayasan Wakaf Islam Al Fikri Riau"
                            width={40}
                            height={40}
                            className="size-10 rounded-lg bg-white object-contain p-1"
                        />
                        <div>
                            <span className="font-display block text-base font-extrabold tracking-tight text-white">
                                {FOUNDATION_IDENTITY.waqafBodyName}
                            </span>
                            <span className="block text-xs text-[#A5D27F]">
                                {FOUNDATION_IDENTITY.name}
                            </span>
                        </div>
                    </Link>
                </div>

                <div className="relative z-10 my-auto py-8">
                    <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-3xl leading-loose text-[#A5D27F]"
                    >
                        السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
                    </p>
                    <h2 className="font-display mt-3 text-3xl leading-tight font-extrabold text-white">
                        Kelola portofolio amal jariyah Anda dalam satu akun.
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        Pantau perkembangan pembangunan sarana pendidikan
                        Islamic Green School dan unduh seluruh Sertifikat
                        Apresiasi Wakaf Anda kapan saja.
                    </p>

                    <ul className="mt-8 space-y-3.5 text-sm">
                        <li className="flex items-center gap-3 text-slate-200">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#A5D27F]">
                                <HistoryIcon className="size-4" />
                            </span>
                            <span>
                                Sinkronisasi riwayat wakaf & infaq lintas
                                perangkat
                            </span>
                        </li>
                        <li className="flex items-center gap-3 text-slate-200">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#A5D27F]">
                                <AwardIcon className="size-4" />
                            </span>
                            <span>
                                Arsip digital Sertifikat Apresiasi Wakaf resmi
                            </span>
                        </li>
                        <li className="flex items-center gap-3 text-slate-200">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#A5D27F]">
                                <ShieldCheckIcon className="size-4" />
                            </span>
                            <span>
                                Perlindungan privasi penuh sesuai UU PDP
                            </span>
                        </li>
                    </ul>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
                    <span>
                        SK Kemenkumham {FOUNDATION_IDENTITY.kemenkumhamDecree}
                    </span>
                    <Link
                        href="/"
                        className="font-semibold text-[#A5D27F] hover:underline"
                    >
                        ← Kembali ke Beranda
                    </Link>
                </div>
            </aside>

            {/* Right Form Container */}
            <main className="flex flex-col items-center justify-center p-5 sm:p-10 lg:col-span-7">
                <div className="w-full max-w-md">
                    <div className="mb-6 flex items-center justify-between lg:hidden">
                        <Link
                            href={home()}
                            className="flex items-center gap-2.5 font-medium"
                        >
                            <img
                                src="/assets/logo.webp"
                                alt="Logo Al-Fikri"
                                width={34}
                                height={34}
                                className="size-8 rounded-md object-contain"
                            />
                            <span className="font-display text-sm font-bold text-[#10325E]">
                                {FOUNDATION_IDENTITY.waqafBodyName}
                            </span>
                        </Link>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-[#286119] hover:underline"
                        >
                            ← Beranda
                        </Link>
                    </div>

                    <div className="rounded-[26px] border border-slate-200/90 bg-white p-7 shadow-[0_20px_50px_-24px_rgba(16,50,94,0.14)] sm:p-9">
                        <div className="mb-6 space-y-1.5">
                            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#10325E]">
                                {title}
                            </h1>
                            <p className="text-sm text-slate-500">
                                {description}
                            </p>
                        </div>

                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}

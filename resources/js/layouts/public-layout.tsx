import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDownIcon,
    CompassIcon,
    DownloadIcon,
    HeartHandshakeIcon,
    HistoryIcon,
    HomeIcon,
    LayoutGridIcon,
    LogInIcon,
    SearchCheckIcon,
    UserCheckIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import { cn } from '@/lib/utils';

interface PublicLayoutProps {
    children: ReactNode;
}

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SharedPageProps {
    auth?: {
        user?: {
            name?: string;
            email?: string;
        } | null;
    };
    [key: string]: unknown;
}

const DESKTOP_PRIMARY_NAV = [
    { label: 'Program', href: '/program' },
    { label: 'Transparansi', href: '/transparansi' },
    { label: 'Tentang Kami', href: '/tentang' },
    { label: 'Kontak', href: '/kontak' },
] as const;

const SECONDARY_LINKS = [
    {
        label: 'Aktivitas & Riwayat Saya',
        href: '/aktivitas',
        note: 'Pantau donasi & unduh sertifikat',
    },
    {
        label: 'Cek Status Invoice',
        href: '/cek-donasi',
        note: 'Verifikasi invoice & nomor WhatsApp',
    },
    {
        label: 'Tanya Jawab (FAQ)',
        href: '/tanya-jawab',
        note: 'Panduan akad, pembayaran & bukti setoran',
    },
    {
        label: 'Syarat dan Ketentuan',
        href: '/syarat-ketentuan',
        note: 'Ketentuan layanan wakaf & infaq digital',
    },
    {
        label: 'Kebijakan Privasi (UU PDP)',
        href: '/kebijakan-privasi',
        note: 'Pelindungan data pribadi wakif',
    },
] as const;

export default function PublicLayout({ children }: PublicLayoutProps) {
    const { url, props } = usePage<SharedPageProps>();
    const pathname = url.split('?')[0] || '/';
    const user = props.auth?.user ?? null;
    const shouldReduceMotion = useReducedMotion();

    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
    const hoverTimerRef = useRef<number | null>(null);

    const openServicesOnHover = () => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
        setServicesMenuOpen(true);
    };

    const closeServicesWithDelay = () => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
        }
        hoverTimerRef.current = window.setTimeout(() => {
            setServicesMenuOpen(false);
        }, 120);
    };
    const [deferredPrompt, setDeferredPrompt] =
        useState<BeforeInstallPromptEvent | null>(null);

    useEffect(() => {
        let rafId: number | null = null;

        const updateScrollState = () => {
            const y = window.scrollY;
            setIsScrolled((prev) => {
                if (!prev && y > 28) {
                    return true;
                }
                if (prev && y < 10) {
                    return false;
                }
                return prev;
            });
            rafId = null;
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(updateScrollState);
            }
        };

        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        };

        updateScrollState();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener(
            'beforeinstallprompt',
            handleBeforeInstallPrompt,
        );

        return () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener(
                'beforeinstallprompt',
                handleBeforeInstallPrompt,
            );
        };
    }, []);

    const isActive = (href: string): boolean => {
        if (href === '/') {
            return pathname === '/';
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const isSecondaryActive = SECONDARY_LINKS.some((link) =>
        isActive(link.href),
    );

    return (
        <div className="waqaf-public font-body-public flex min-h-screen flex-col bg-[#F8FAFC] pb-20 text-[#0F1F33] md:pb-0">
            <a
                href="#konten-utama"
                className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#286119] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
                Lewati ke konten utama
            </a>

            {/* Desktop Header: Full Width at top, Transitions smoothly to Floating Island on scroll */}
            <header
                className={cn(
                    'no-print sticky top-0 z-50 hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:block',
                    isScrolled ? 'px-4 pt-3 sm:px-6 lg:px-8' : 'px-0 pt-0',
                )}
            >
                <div
                    className={cn(
                        'waqaf-nav-shell mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                        isScrolled ? 'is-scrolled waqaf-liquid-glass' : '',
                    )}
                >
                    <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="flex shrink-0 items-center gap-3 rounded-xl py-1 focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden"
                        >
                            <img
                                src="/assets/logo.webp"
                                alt="Logo Yayasan Wakaf Islam Al Fikri Riau"
                                width={40}
                                height={40}
                                className="size-10 shrink-0 rounded-lg object-contain"
                            />
                            <span className="flex flex-col leading-tight">
                                <span className="font-display text-base font-extrabold tracking-tight whitespace-nowrap text-[#10325E]">
                                    Badan Wakaf Al-Fikri
                                </span>
                                <span className="text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-[#3D7C20] uppercase">
                                    Nazhir Wakaf Umat
                                </span>
                            </span>
                        </Link>

                        <nav
                            aria-label="Navigasi utama"
                            className="flex items-center gap-7"
                        >
                            {DESKTOP_PRIMARY_NAV.map((item) => {
                                const active = isActive(item.href);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            'relative py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200',
                                            active
                                                ? 'text-[#286119]'
                                                : 'text-slate-600 hover:text-[#10325E]',
                                        )}
                                    >
                                        {item.label}
                                        {active && (
                                            <motion.span
                                                layoutId={
                                                    shouldReduceMotion
                                                        ? undefined
                                                        : 'desktop-nav-active-bar'
                                                }
                                                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#3D7C20]"
                                            />
                                        )}
                                    </Link>
                                );
                            })}

                            <div
                                onMouseEnter={openServicesOnHover}
                                onMouseLeave={closeServicesWithDelay}
                                className="relative"
                            >
                                <DropdownMenu
                                    open={servicesMenuOpen}
                                    onOpenChange={setServicesMenuOpen}
                                    modal={false}
                                >
                                    <DropdownMenuTrigger
                                        className={cn(
                                            'relative inline-flex cursor-pointer items-center gap-1.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-hidden',
                                            isSecondaryActive
                                                ? 'text-[#286119]'
                                                : 'text-slate-600 hover:text-[#10325E]',
                                        )}
                                    >
                                        <span>Layanan</span>
                                        <ChevronDownIcon
                                            className={cn(
                                                'size-4 opacity-70 transition-transform duration-150',
                                                servicesMenuOpen &&
                                                    'rotate-180',
                                            )}
                                        />
                                        {isSecondaryActive && (
                                            <motion.span
                                                layoutId={
                                                    shouldReduceMotion
                                                        ? undefined
                                                        : 'desktop-nav-active-bar'
                                                }
                                                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#3D7C20]"
                                            />
                                        )}
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="center"
                                        sideOffset={6}
                                        onMouseEnter={openServicesOnHover}
                                        onMouseLeave={closeServicesWithDelay}
                                        className="waqaf-public z-50 w-64 rounded-2xl border border-slate-200 !bg-white p-1.5 text-[#0F1F33] shadow-2xl"
                                    >
                                        {SECONDARY_LINKS.slice(0, 3).map(
                                            (link) => {
                                                const active = isActive(
                                                    link.href,
                                                );

                                                return (
                                                    <DropdownMenuItem
                                                        key={link.href}
                                                        asChild
                                                        className={cn(
                                                            'group flex cursor-pointer flex-col items-start gap-0.5 rounded-xl px-3 py-2 leading-tight transition-colors duration-150',
                                                            active
                                                                ? '!bg-[#286119] !text-white focus:!bg-[#286119] focus:!text-white data-[highlighted]:!bg-[#286119] data-[highlighted]:!text-white'
                                                                : 'bg-transparent hover:!bg-[#F2F9EC] hover:!text-[#286119] focus:!bg-[#F2F9EC] focus:!text-[#286119] data-[highlighted]:!bg-[#F2F9EC] data-[highlighted]:!text-[#286119]',
                                                        )}
                                                    >
                                                        <Link href={link.href}>
                                                            <span
                                                                className={cn(
                                                                    'text-sm leading-tight font-semibold transition-colors',
                                                                    active
                                                                        ? 'text-white'
                                                                        : 'text-[#10325E] group-hover:text-[#286119] group-focus:text-[#286119] group-data-[highlighted]:text-[#286119]',
                                                                )}
                                                            >
                                                                {link.label}
                                                            </span>
                                                            <span
                                                                className={cn(
                                                                    'text-xs leading-snug transition-colors',
                                                                    active
                                                                        ? 'text-[#E1F1D2]'
                                                                        : 'text-slate-500 group-hover:text-[#3D7C20] group-focus:text-[#3D7C20] group-data-[highlighted]:text-[#3D7C20]',
                                                                )}
                                                            >
                                                                {link.note}
                                                            </span>
                                                        </Link>
                                                    </DropdownMenuItem>
                                                );
                                            },
                                        )}
                                        <DropdownMenuSeparator className="my-1 bg-slate-100" />
                                        {SECONDARY_LINKS.slice(3).map(
                                            (link) => {
                                                const active = isActive(
                                                    link.href,
                                                );

                                                return (
                                                    <DropdownMenuItem
                                                        key={link.href}
                                                        asChild
                                                        className={cn(
                                                            'group flex cursor-pointer flex-col items-start gap-0.5 rounded-xl px-3 py-1.5 leading-tight transition-colors duration-150',
                                                            active
                                                                ? '!bg-[#286119] !text-white focus:!bg-[#286119] focus:!text-white data-[highlighted]:!bg-[#286119] data-[highlighted]:!text-white'
                                                                : 'bg-transparent hover:!bg-[#F2F9EC] hover:!text-[#286119] focus:!bg-[#F2F9EC] focus:!text-[#286119] data-[highlighted]:!bg-[#F2F9EC] data-[highlighted]:!text-[#286119]',
                                                        )}
                                                    >
                                                        <Link href={link.href}>
                                                            <span
                                                                className={cn(
                                                                    'text-xs leading-tight font-semibold transition-colors',
                                                                    active
                                                                        ? 'text-white'
                                                                        : 'text-slate-700 group-hover:text-[#286119] group-focus:text-[#286119] group-data-[highlighted]:text-[#286119]',
                                                                )}
                                                            >
                                                                {link.label}
                                                            </span>
                                                            <span
                                                                className={cn(
                                                                    'text-xs leading-snug transition-colors',
                                                                    active
                                                                        ? 'text-[#E1F1D2]'
                                                                        : 'text-slate-500 group-hover:text-[#3D7C20] group-focus:text-[#3D7C20] group-data-[highlighted]:text-[#3D7C20]',
                                                                )}
                                                            >
                                                                {link.note}
                                                            </span>
                                                        </Link>
                                                    </DropdownMenuItem>
                                                );
                                            },
                                        )}
                                        <DropdownMenuSeparator className="my-1 bg-slate-100" />
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                if (deferredPrompt) {
                                                    void deferredPrompt.prompt();
                                                    return;
                                                }
                                                toast.info(
                                                    'Aplikasi siap diinstal (PWA): Gunakan menu browser Anda lalu pilih "Install Aplikasi" atau "Tambahkan ke Layar Utama".',
                                                );
                                            }}
                                            className="group flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#286119] transition-colors hover:!bg-[#F2F9EC] hover:!text-[#286119] focus:!bg-[#F2F9EC] focus:!text-[#286119] data-[highlighted]:!bg-[#F2F9EC] data-[highlighted]:!text-[#286119]"
                                        >
                                            <DownloadIcon className="size-3.5" />
                                            <span>Install Aplikasi (PWA)</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </nav>

                        <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
                            <Link
                                href="/aktivitas"
                                className={cn(
                                    'inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors',
                                    isActive('/aktivitas')
                                        ? 'border-[#3D7C20] bg-[#F2F9EC] text-[#286119]'
                                        : 'border-slate-200 bg-white text-[#10325E] hover:border-slate-300',
                                )}
                            >
                                <HistoryIcon className="size-3.5 text-[#3D7C20]" />
                                <span>Aktivitas</span>
                            </Link>

                            {user ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] transition-colors hover:border-slate-300"
                                >
                                    <UserCheckIcon className="size-3.5 text-[#3D7C20]" />
                                    <span>Akun Saya</span>
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] transition-colors hover:border-slate-300"
                                >
                                    <LogInIcon className="size-3.5 text-[#3D7C20]" />
                                    <span>Masuk</span>
                                </Link>
                            )}

                            <Link
                                href="/program"
                                className="inline-flex h-10 items-center rounded-xl bg-[#3D7C20] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgb(61_124_32/0.65)] transition duration-200 hover:bg-[#286119] active:scale-[0.97]"
                            >
                                Donasi Sekarang
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Top Header */}
            <header
                className={cn(
                    'no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-shadow duration-200 md:hidden',
                    isScrolled && 'shadow-xs',
                )}
            >
                <div className="flex h-15 items-center justify-between px-4">
                    <Link
                        href="/"
                        aria-label="Beranda Badan Wakaf Al-Fikri"
                        className="flex items-center rounded-lg py-1"
                    >
                        <img
                            src="/assets/logo.webp"
                            alt="Logo Yayasan Wakaf Islam Al-Fikri Riau"
                            width={42}
                            height={42}
                            className="size-10.5 shrink-0 rounded-lg object-contain"
                        />
                    </Link>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/cek-donasi"
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E]"
                        >
                            <SearchCheckIcon className="size-3.5 text-[#3D7C20]" />
                            <span>Cek Donasi</span>
                        </Link>
                        <Link
                            href={user ? '/dashboard' : '/login'}
                            className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#F2F9EC] px-2.5 text-xs font-semibold text-[#286119]"
                        >
                            <LogInIcon className="size-3.5" />
                            <span>{user ? 'Akun' : 'Masuk'}</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main id="konten-utama" className="flex-1">
                {children}
            </main>

            {/* Deep Forest-Navy Dark Footer (Inspired by @shuffle-20261107-1411-12152) */}
            <footer className="no-print relative overflow-hidden bg-[#0B2216] py-16 text-slate-300 sm:py-20">
                <div
                    className="waqaf-pattern pointer-events-none absolute inset-0 opacity-[0.04]"
                    aria-hidden="true"
                />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <Link href="/" className="flex items-center gap-3">
                                <img
                                    src="/assets/logo.webp"
                                    alt="Logo Yayasan Wakaf Islam Al Fikri Riau"
                                    width={40}
                                    height={40}
                                    className="size-10 shrink-0 rounded-lg bg-white object-contain p-1"
                                />
                                <div>
                                    <span className="font-display block text-lg font-extrabold tracking-tight text-white">
                                        {FOUNDATION_IDENTITY.waqafBodyName}
                                    </span>
                                    <span className="block text-xs text-[#A5D27F]">
                                        {FOUNDATION_IDENTITY.name}
                                    </span>
                                </div>
                            </Link>
                            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300/90">
                                Nazhir Wakaf Umat dan Unit Pengumpul Zakat (UPZ)
                                di bawah {FOUNDATION_IDENTITY.name}. Mengelola
                                wakaf dan infaq untuk pendidikan Islamic Green
                                School, ibadah, dan kemaslahatan umat.
                            </p>
                            <div className="mt-6 max-w-sm rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-300">
                                <p className="font-semibold text-white">
                                    SK Menkumham RI:{' '}
                                    {FOUNDATION_IDENTITY.kemenkumhamDecree} (
                                    {FOUNDATION_IDENTITY.kemenkumhamDateLabel})
                                </p>
                                <p className="mt-1 text-slate-400">
                                    Akta Pendirian{' '}
                                    {FOUNDATION_IDENTITY.deedNumber} (
                                    {FOUNDATION_IDENTITY.foundedDateLabel}) ·
                                    Ketua: {FOUNDATION_IDENTITY.leaderName}
                                </p>
                                <p className="mt-1 text-slate-400">
                                    {FOUNDATION_IDENTITY.phoneFax} ·{' '}
                                    {FOUNDATION_IDENTITY.email}
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-3">
                            <p className="text-xs font-semibold tracking-[0.16em] text-white uppercase">
                                Layanan Wakaf & Infaq
                            </p>
                            <ul className="mt-5 flex flex-col gap-3 text-sm">
                                <li>
                                    <Link
                                        href="/program"
                                        className="transition-colors hover:text-white"
                                    >
                                        Katalog Program Wakaf
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/program"
                                        className="transition-colors hover:text-white"
                                    >
                                        Tunaikan Wakaf &amp; Infaq
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/aktivitas"
                                        className="transition-colors hover:text-white"
                                    >
                                        Aktivitas & Riwayat Saya
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/cek-donasi"
                                        className="transition-colors hover:text-white"
                                    >
                                        Cek Status & Cetak Sertifikat
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/transparansi"
                                        className="transition-colors hover:text-white"
                                    >
                                        Laporan Transparansi Dana
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/onboarding"
                                        className="transition-colors hover:text-white"
                                    >
                                        Onboarding Wakif Baru
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="lg:col-span-4">
                            <p className="text-xs font-semibold tracking-[0.16em] text-white uppercase">
                                Informasi & Sekretariat
                            </p>
                            <ul className="mt-5 flex flex-col gap-3 text-sm">
                                <li>
                                    <Link
                                        href="/tentang"
                                        className="transition-colors hover:text-white"
                                    >
                                        Tentang Kami & Legalitas
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/tanya-jawab"
                                        className="transition-colors hover:text-white"
                                    >
                                        Tanya Jawab (FAQ)
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/kontak"
                                        className="transition-colors hover:text-white"
                                    >
                                        Kontak Kami & Konsultasi Wakaf
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/syarat-ketentuan"
                                        className="transition-colors hover:text-white"
                                    >
                                        Syarat dan Ketentuan
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/kebijakan-privasi"
                                        className="transition-colors hover:text-white"
                                    >
                                        Kebijakan Privasi (UU PDP)
                                    </Link>
                                </li>
                                <li className="pt-2">
                                    <a
                                        href={
                                            FOUNDATION_IDENTITY.officialWebsite
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-semibold text-[#A5D27F] hover:underline"
                                    >
                                        <span>
                                            Website Resmi Sekolah
                                            (alfikririau.sch.id)
                                        </span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            © {new Date().getFullYear()}{' '}
                            {FOUNDATION_IDENTITY.waqafBodyName}.{' '}
                            {FOUNDATION_IDENTITY.name}.
                        </p>
                        <p>
                            Data donatur dilindungi sesuai UU Pelindungan Data
                            Pribadi (UU PDP).
                        </p>
                    </div>
                </div>
            </footer>

            {/* Mobile Bottom Navigation Bar */}
            <nav
                aria-label="Navigasi bawah seluler"
                className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
            >
                <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-1">
                    <Link
                        href="/"
                        className={cn(
                            'relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                            pathname === '/'
                                ? 'text-[#286119]'
                                : 'text-slate-500',
                        )}
                    >
                        {pathname === '/' && (
                            <motion.span
                                layoutId={
                                    shouldReduceMotion
                                        ? undefined
                                        : 'mobile-bottom-indicator'
                                }
                                className="absolute top-0 h-0.5 w-8 rounded-full bg-[#3D7C20]"
                            />
                        )}
                        <HomeIcon className="size-5" />
                        <span>Beranda</span>
                    </Link>

                    <Link
                        href="/program"
                        className={cn(
                            'relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                            isActive('/program')
                                ? 'text-[#286119]'
                                : 'text-slate-500',
                        )}
                    >
                        {isActive('/program') && (
                            <motion.span
                                layoutId={
                                    shouldReduceMotion
                                        ? undefined
                                        : 'mobile-bottom-indicator'
                                }
                                className="absolute top-0 h-0.5 w-8 rounded-full bg-[#3D7C20]"
                            />
                        )}
                        <CompassIcon className="size-5" />
                        <span>Program</span>
                    </Link>

                    <div className="flex items-center justify-center">
                        <Link
                            href="/program"
                            aria-label="Tunaikan Wakaf atau Infaq Sekarang"
                            className="flex flex-col items-center justify-center"
                        >
                            <span className="-mt-4 flex size-11 items-center justify-center rounded-full border-2 border-white bg-[#3D7C20] text-white shadow-md">
                                <HeartHandshakeIcon className="size-5" />
                            </span>
                            <span className="mt-0.5 text-[11px] font-bold text-[#286119]">
                                Tunaikan
                            </span>
                        </Link>
                    </div>

                    <Link
                        href="/aktivitas"
                        className={cn(
                            'relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                            isActive('/aktivitas')
                                ? 'text-[#286119]'
                                : 'text-slate-500',
                        )}
                    >
                        {isActive('/aktivitas') && (
                            <motion.span
                                layoutId={
                                    shouldReduceMotion
                                        ? undefined
                                        : 'mobile-bottom-indicator'
                                }
                                className="absolute top-0 h-0.5 w-8 rounded-full bg-[#3D7C20]"
                            />
                        )}
                        <HistoryIcon className="size-5" />
                        <span>Aktivitas</span>
                    </Link>

                    <Sheet
                        open={mobileDrawerOpen}
                        onOpenChange={setMobileDrawerOpen}
                    >
                        <SheetTrigger asChild>
                            <button
                                type="button"
                                aria-label="Buka menu halaman lainnya"
                                className={cn(
                                    'relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                                    mobileDrawerOpen
                                        ? 'text-[#286119]'
                                        : 'text-slate-500',
                                )}
                            >
                                <LayoutGridIcon className="size-5" />
                                <span>Lainnya</span>
                            </button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="waqaf-public font-body-public w-[86vw] max-w-sm overflow-y-auto border-l border-slate-200 bg-white text-[#0F1F33]"
                        >
                            <SheetHeader className="border-b border-slate-200 pb-4 text-left">
                                <div className="flex items-center gap-2.5">
                                    <img
                                        src="/assets/logo.webp"
                                        alt="Logo Yayasan Wakaf Islam Al Fikri Riau"
                                        width={32}
                                        height={32}
                                        className="size-8 rounded-md object-contain"
                                    />
                                    <SheetTitle className="font-display text-base font-bold text-[#10325E]">
                                        Menu & Layanan Wakaf
                                    </SheetTitle>
                                </div>
                                <SheetDescription className="text-xs text-slate-500">
                                    {FOUNDATION_IDENTITY.name}
                                </SheetDescription>
                            </SheetHeader>

                            <div className="p-4">
                                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                                    <p className="font-display text-sm font-bold text-[#10325E]">
                                        {user
                                            ? `Assalamu'alaikum, ${user.name}`
                                            : 'Akun Wakif & Donatur'}
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                        {user
                                            ? 'Kelola profil dan pantau riwayat wakaf serta infaq Anda.'
                                            : 'Masuk dengan akun atau Google untuk menyimpan riwayat wakaf dan sertifikat.'}
                                    </p>
                                    <div className="mt-3 flex gap-2">
                                        {user ? (
                                            <Link
                                                href="/dashboard"
                                                onClick={() =>
                                                    setMobileDrawerOpen(false)
                                                }
                                                className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-[#3D7C20] px-3 text-xs font-semibold text-white"
                                            >
                                                Buka Dashboard
                                            </Link>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/login"
                                                    onClick={() =>
                                                        setMobileDrawerOpen(
                                                            false,
                                                        )
                                                    }
                                                    className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-[#3D7C20] px-3 text-xs font-semibold text-white"
                                                >
                                                    Masuk Akun
                                                </Link>
                                                <Link
                                                    href="/register"
                                                    onClick={() =>
                                                        setMobileDrawerOpen(
                                                            false,
                                                        )
                                                    }
                                                    className="inline-flex h-9 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#10325E]"
                                                >
                                                    Daftar Baru
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileDrawerOpen(false);
                                            if (deferredPrompt) {
                                                void deferredPrompt.prompt();
                                                return;
                                            }
                                            toast.info(
                                                'Aplikasi siap diinstal (PWA): Gunakan menu browser Anda lalu pilih "Install Aplikasi" atau "Tambahkan ke Layar Utama".',
                                            );
                                        }}
                                        className="mt-2.5 flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3D7C20]/30 bg-[#F2F9EC] px-3 text-xs font-bold text-[#286119]"
                                    >
                                        <DownloadIcon className="size-3.5" />
                                        <span>
                                            Install Aplikasi Wakaf (PWA)
                                        </span>
                                    </button>
                                </div>

                                <nav
                                    aria-label="Daftar halaman informasi"
                                    className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white"
                                >
                                    {[
                                        ...DESKTOP_PRIMARY_NAV.map((p) => ({
                                            label: p.label,
                                            href: p.href,
                                            note: 'Halaman utama',
                                        })),
                                        ...SECONDARY_LINKS,
                                    ].map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() =>
                                                setMobileDrawerOpen(false)
                                            }
                                            className={cn(
                                                'block px-4 py-3 transition-colors',
                                                isActive(item.href)
                                                    ? 'bg-[#F2F9EC]'
                                                    : 'hover:bg-slate-50',
                                            )}
                                        >
                                            <p
                                                className={cn(
                                                    'text-sm font-semibold',
                                                    isActive(item.href)
                                                        ? 'text-[#286119]'
                                                        : 'text-[#10325E]',
                                                )}
                                            >
                                                {item.label}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {item.note}
                                            </p>
                                        </Link>
                                    ))}
                                </nav>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
        </div>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDownIcon,
    ChevronRightIcon,
    ExternalLinkIcon,
    EyeIcon,
    LogOutIcon,
    MenuIcon,
    ShieldCheckIcon,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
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

interface AdminUserProps {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    role: string;
    role_label: string;
    role_description: string;
    can_access_admin: boolean;
    is_read_only: boolean;
    allowed_modules: string[];
}

interface DemoAccountItem {
    role: string;
    label: string;
    name: string;
    email: string;
    description: string;
    target_url: string;
}

export interface SharedAdminAuthProps {
    auth: {
        user: AdminUserProps | null;
        role: string | null;
        role_label: string | null;
        role_description: string | null;
        can_access_admin: boolean;
        is_read_only: boolean;
        allowed_modules: string[];
        demo_accounts?: DemoAccountItem[];
    };
    demo_accounts?: DemoAccountItem[];
    [key: string]: unknown;
}

interface AdminNavItem {
    module: string;
    label: string;
    href: string;
    group: 'keuangan' | 'program' | 'sistem';
}

const NAV_GROUPS: Array<{
    id: 'keuangan' | 'program' | 'sistem';
    title: string;
}> = [
    { id: 'keuangan', title: 'OPERASIONAL & KEUANGAN' },
    { id: 'program', title: 'PROGRAM & KONTEN' },
    { id: 'sistem', title: 'TATA KELOLA & PENGATURAN' },
];

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
    {
        module: 'dashboard',
        label: 'Ringkasan & Laporan',
        href: '/admin',
        group: 'keuangan',
    },
    {
        module: 'distributions',
        label: 'Penyaluran & Buku Besar',
        href: '/admin/penyaluran',
        group: 'keuangan',
    },
    {
        module: 'donations',
        label: 'Donasi & Verifikasi',
        href: '/admin/donasi',
        group: 'keuangan',
    },
    {
        module: 'programs',
        label: 'Program & Paket',
        href: '/admin/program',
        group: 'program',
    },
    {
        module: 'cms',
        label: 'Konten Beranda & FAQ',
        href: '/admin/cms',
        group: 'program',
    },
    {
        module: 'users',
        label: 'Pengurus & Audit Log',
        href: '/admin/pengguna',
        group: 'sistem',
    },
    {
        module: 'settings',
        label: 'Pengaturan Lembaga',
        href: '/admin/pengaturan',
        group: 'sistem',
    },
];

interface AdminLayoutProps {
    children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const page = usePage<SharedAdminAuthProps>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const allowedModules =
        user?.allowed_modules ?? page.props.auth?.allowed_modules ?? [];
    const isReadOnly = Boolean(
        user?.is_read_only ?? page.props.auth?.is_read_only,
    );
    const demoAccounts =
        page.props.auth?.demo_accounts ?? page.props.demo_accounts ?? [];

    const [mobileOpen, setMobileOpen] = useState(false);

    const visibleNavItems = ADMIN_NAV_ITEMS.filter((item) =>
        allowedModules.includes(item.module),
    );

    const isActive = (href: string): boolean => {
        const pathname = currentUrl.split('?')[0];
        if (href === '/admin') {
            return pathname === '/admin';
        }
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const handleSwitchRole = (role: string) => {
        router.post(
            '/auth/demo-login',
            { role },
            {
                preserveScroll: false,
                onSuccess: () => {
                    toast.success('Peran sesi berhasil diganti.');
                },
            },
        );
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="waqaf-public font-body-public flex min-h-[100dvh] bg-[#F8FAFC] text-[#0F1F33]">
            {/* Bespoke Editorial Sidebar (#071910 Deep Forest) */}
            <aside
                aria-label="Navigasi panel admin"
                className="no-print sticky top-0 hidden h-[100dvh] w-64 shrink-0 flex-col justify-between border-r border-white/8 bg-[#071910] text-white lg:flex"
            >
                <div className="flex flex-col overflow-y-auto px-4 py-5">
                    {/* Brand Header Card */}
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                        <Link
                            href="/admin"
                            className="flex items-center gap-3 focus-visible:outline-hidden"
                        >
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs">
                                <img
                                    src="/assets/logo.webp"
                                    alt={`Logo ${FOUNDATION_IDENTITY.name}`}
                                    width={32}
                                    height={32}
                                    className="size-7 object-contain"
                                />
                            </div>
                            <div className="min-w-0">
                                <p className="font-display truncate text-xs font-bold tracking-tight text-white sm:text-sm">
                                    Badan Wakaf Al-Fikri
                                </p>
                                <p className="truncate text-xs text-slate-300">
                                    Riau · Panel Pengurus
                                </p>
                            </div>
                        </Link>

                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-xs">
                            <span className="truncate text-slate-300">
                                Peran Aktif:
                            </span>
                            <span className="truncate rounded-md bg-[#286119] px-2 py-0.5 font-bold text-[#E1F1D2]">
                                {user?.role_label ?? 'Pengurus'}
                            </span>
                        </div>
                    </div>

                    {/* Semantic Nav Groups */}
                    <div className="mt-5 space-y-5">
                        {NAV_GROUPS.map((grp) => {
                            const groupItems = visibleNavItems.filter(
                                (item) => item.group === grp.id,
                            );
                            if (groupItems.length === 0) {
                                return null;
                            }

                            return (
                                <div key={grp.id}>
                                    <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                        {grp.title}
                                    </p>
                                    <nav
                                        aria-label={grp.title}
                                        className="mt-1 space-y-0.5"
                                    >
                                        {groupItems.map((item) => {
                                            const active = isActive(item.href);

                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={cn(
                                                        'relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#A5D27F] focus-visible:outline-hidden',
                                                        active
                                                            ? 'font-bold text-white'
                                                            : 'text-slate-300 hover:bg-white/6 hover:text-white',
                                                    )}
                                                >
                                                    {active && (
                                                        <motion.div
                                                            layoutId="activeAdminNavIndicator"
                                                            className="absolute inset-0 rounded-xl border-l-[3px] border-l-[#A5D27F] bg-white/[0.12] shadow-xs"
                                                            transition={{
                                                                type: 'spring',
                                                                stiffness: 380,
                                                                damping: 28,
                                                                mass: 0.8,
                                                            }}
                                                        />
                                                    )}
                                                    <span className="relative z-10 truncate text-sm">
                                                        {item.label}
                                                    </span>
                                                    {active && (
                                                        <motion.span
                                                            layoutId="activeAdminNavDot"
                                                            className="relative z-10 size-1.5 shrink-0 rounded-full bg-[#A5D27F]"
                                                            transition={{
                                                                type: 'spring',
                                                                stiffness: 400,
                                                                damping: 26,
                                                            }}
                                                        />
                                                    )}
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Refined Footer Actions */}
                <div className="space-y-2 border-t border-white/10 p-4">
                    <Link
                        href="/"
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <span>Lihat Website Publik</span>
                        <ExternalLinkIcon className="size-3.5 text-[#A5D27F]" />
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/15 hover:text-white"
                    >
                        <span>Keluar Sesi</span>
                        <LogOutIcon className="size-3.5" />
                    </button>
                </div>
            </aside>

            {/* Right Workspace Area */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* Sticky Topbar */}
                <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <div className="lg:hidden">
                            <Sheet
                                open={mobileOpen}
                                onOpenChange={setMobileOpen}
                            >
                                <SheetTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label="Buka menu navigasi admin"
                                        className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#10325E]"
                                    >
                                        <MenuIcon className="size-5" />
                                    </button>
                                </SheetTrigger>
                                <SheetContent
                                    side="left"
                                    className="waqaf-public w-72 border-r border-white/10 bg-[#071910] p-5 text-white"
                                >
                                    <SheetHeader className="border-b border-white/10 pb-4 text-left">
                                        <div className="flex items-center gap-2.5">
                                            <img
                                                src="/assets/logo.webp"
                                                alt="Logo Yayasan"
                                                width={32}
                                                height={32}
                                                className="size-8 rounded-md bg-white object-contain p-0.5"
                                            />
                                            <SheetTitle className="font-display text-sm font-bold text-white">
                                                Badan Wakaf Al-Fikri
                                            </SheetTitle>
                                        </div>
                                        <SheetDescription className="text-xs text-[#A5D27F]">
                                            {user?.name} ({user?.role_label})
                                        </SheetDescription>
                                    </SheetHeader>

                                    <div className="mt-4 space-y-4">
                                        {NAV_GROUPS.map((grp) => {
                                            const items =
                                                visibleNavItems.filter(
                                                    (it) => it.group === grp.id,
                                                );
                                            if (items.length === 0) {
                                                return null;
                                            }

                                            return (
                                                <div key={grp.id}>
                                                    <p className="px-2 text-[11px] font-bold text-slate-400 uppercase">
                                                        {grp.title}
                                                    </p>
                                                    <nav
                                                        aria-label={`Menu ${grp.title} seluler`}
                                                        className="mt-1 space-y-1"
                                                    >
                                                        {items.map((item) => {
                                                            const active =
                                                                isActive(
                                                                    item.href,
                                                                );
                                                            return (
                                                                <Link
                                                                    key={
                                                                        item.href
                                                                    }
                                                                    href={
                                                                        item.href
                                                                    }
                                                                    onClick={() =>
                                                                        setMobileOpen(
                                                                            false,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                                                                        active
                                                                            ? 'border-l-2 border-l-[#A5D27F] bg-white/10 text-white'
                                                                            : 'text-slate-300 hover:bg-white/10 hover:text-white',
                                                                    )}
                                                                >
                                                                    <span>
                                                                        {
                                                                            item.label
                                                                        }
                                                                    </span>
                                                                    {active && (
                                                                        <ChevronRightIcon className="size-3.5 text-[#A5D27F]" />
                                                                    )}
                                                                </Link>
                                                            );
                                                        })}
                                                    </nav>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                                        <Link
                                            href="/"
                                            onClick={() => setMobileOpen(false)}
                                            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                                        >
                                            <span>Lihat Website Publik</span>
                                            <ExternalLinkIcon className="size-3.5 text-[#A5D27F]" />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-300 hover:bg-red-500/15 hover:text-white"
                                        >
                                            <span>Keluar Sesi</span>
                                            <LogOutIcon className="size-3.5" />
                                        </button>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <ShieldCheckIcon className="hidden size-4 text-[#286119] sm:inline" />
                            <span className="font-display text-xs font-bold text-[#10325E] sm:text-sm md:text-base">
                                {FOUNDATION_IDENTITY.name}
                            </span>
                            <span className="hidden rounded-md bg-[#F2F9EC] px-2 py-0.5 text-xs font-semibold text-[#286119] md:inline-block">
                                {user?.name}
                            </span>
                        </div>
                    </div>

                    {/* Right Topbar: Read-only Indicator & Quick Role Switcher */}
                    <div className="flex items-center gap-2.5">
                        {isReadOnly && (
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
                                <EyeIcon className="size-3.5" />
                                <span>Mode Audit (Read-Only)</span>
                            </span>
                        )}

                        {demoAccounts.length > 0 && (
                            <DropdownMenu>
                                <DropdownMenuTrigger className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E] transition-colors hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden">
                                    <span className="hidden text-slate-500 sm:inline">
                                        Ganti Role Demo:
                                    </span>
                                    <strong className="text-[#286119]">
                                        {user?.role_label ?? 'Pilih Role'}
                                    </strong>
                                    <ChevronDownIcon className="size-3.5 opacity-70" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="waqaf-public z-50 w-72 rounded-2xl border border-slate-200 !bg-white p-1.5 text-[#0F1F33] shadow-2xl"
                                >
                                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-500">
                                        Beralih instan antar-peran untuk menguji
                                        hak akses:
                                    </div>
                                    <DropdownMenuSeparator className="my-1 bg-slate-100" />
                                    {demoAccounts.map((demo) => {
                                        const isCurrentRole =
                                            user?.role === demo.role;

                                        return (
                                            <DropdownMenuItem
                                                key={demo.role}
                                                onSelect={() =>
                                                    handleSwitchRole(demo.role)
                                                }
                                                data-test={`switch-role-${demo.role}`}
                                                className={cn(
                                                    'group flex cursor-pointer flex-col items-start gap-0.5 rounded-xl px-3 py-2 leading-tight transition-colors',
                                                    isCurrentRole
                                                        ? '!bg-[#286119] !text-white focus:!bg-[#286119] focus:!text-white data-[highlighted]:!bg-[#286119] data-[highlighted]:!text-white'
                                                        : 'bg-transparent hover:!bg-[#F2F9EC] hover:!text-[#10325E] focus:!bg-[#F2F9EC] focus:!text-[#10325E] data-[highlighted]:!bg-[#F2F9EC] data-[highlighted]:!text-[#10325E]',
                                                )}
                                            >
                                                <div className="flex w-full items-center justify-between gap-2">
                                                    <span
                                                        className={cn(
                                                            'text-xs font-bold',
                                                            isCurrentRole
                                                                ? 'text-white'
                                                                : 'text-[#10325E] group-hover:text-[#286119] group-data-[highlighted]:text-[#286119]',
                                                        )}
                                                    >
                                                        {demo.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'text-xs font-semibold',
                                                            isCurrentRole
                                                                ? 'text-[#E1F1D2]'
                                                                : 'text-slate-400 group-hover:text-[#286119] group-data-[highlighted]:text-[#286119]',
                                                        )}
                                                    >
                                                        {isCurrentRole
                                                            ? 'Aktif'
                                                            : demo.target_url}
                                                    </span>
                                                </div>
                                                <span
                                                    className={cn(
                                                        'line-clamp-1 text-xs',
                                                        isCurrentRole
                                                            ? 'text-white/85'
                                                            : 'text-slate-500',
                                                    )}
                                                >
                                                    {demo.description}
                                                </span>
                                            </DropdownMenuItem>
                                        );
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

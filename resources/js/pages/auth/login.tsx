import { Form, Head, router, usePage } from '@inertiajs/react';
import {
    CalculatorIcon,
    EyeIcon,
    FileEditIcon,
    HeartHandshakeIcon,
    ShieldAlertIcon,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

interface DemoAccountItem {
    role: string;
    label: string;
    name: string;
    email: string;
    description: string;
    target_url: string;
}

interface SharedAuthDemoProps {
    auth?: {
        demo_accounts?: DemoAccountItem[];
    };
    [key: string]: unknown;
}

const DEFAULT_DEMO_ACCOUNTS: DemoAccountItem[] = [
    {
        role: 'super_admin',
        label: 'Super Admin',
        name: 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
        email: 'superadmin@alfikririau.sch.id',
        description:
            'Akses penuh seluruh modul, pengguna, peran, pengaturan & audit log.',
        target_url: '/admin',
    },
    {
        role: 'admin_keuangan',
        label: 'Admin Keuangan',
        name: 'Bendahara Badan Wakaf Al-Fikri',
        email: 'keuangan@alfikririau.sch.id',
        description:
            'Verifikasi donasi, input donasi offline, refund, penyaluran & buku besar.',
        target_url: '/admin',
    },
    {
        role: 'admin_konten',
        label: 'Admin Konten',
        name: 'Tim Program & Humas Al-Fikri',
        email: 'konten@alfikririau.sch.id',
        description:
            'Kelola program wakaf/infaq, paket nominal, kabar penyaluran, banner & FAQ.',
        target_url: '/admin',
    },
    {
        role: 'auditor',
        label: 'Auditor (Pengawas)',
        name: 'Dewan Pengawas Yayasan Al-Fikri',
        email: 'auditor@alfikririau.sch.id',
        description:
            'Akses baca (read-only) seluruh laporan keuangan, penyaluran & audit log.',
        target_url: '/admin',
    },
    {
        role: 'wakif',
        label: 'Wakif / Donatur',
        name: 'H. Ahmad Fauzi (Wakif)',
        email: 'wakif@alfikririau.sch.id',
        description:
            'Dashboard donatur, riwayat wakaf & infaq pribadi, serta unduh sertifikat.',
        target_url: '/dashboard',
    },
];

function getRoleIcon(role: string) {
    switch (role) {
        case 'super_admin':
            return ShieldAlertIcon;
        case 'admin_keuangan':
            return CalculatorIcon;
        case 'admin_konten':
            return FileEditIcon;
        case 'auditor':
            return EyeIcon;
        default:
            return HeartHandshakeIcon;
    }
}

export default function Login({ status, canResetPassword }: Props) {
    const { props } = usePage<SharedAuthDemoProps>();
    const demoAccounts = props.auth?.demo_accounts ?? DEFAULT_DEMO_ACCOUNTS;
    const [loadingRole, setLoadingRole] = useState<string | null>(null);

    const handleGoogleSignIn = () => {
        toast.info(
            'Integrasi OAuth Google siap dihubungkan ke endpoint Socialite backend (/auth/google/redirect).',
        );
    };

    const handleQuickDemoLogin = (role: string) => {
        setLoadingRole(role);
        router.post(
            '/auth/demo-login',
            { role },
            {
                onFinish: () => setLoadingRole(null),
            },
        );
    };

    return (
        <>
            <Head title="Masuk Akun & Akses Demo Role" />

            {/* One-Click Demo Login per Role */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-xs font-bold text-[#10325E] sm:text-sm">
                        Masuk Cepat Akun Demo (1 Klik per Role)
                    </p>
                    <span className="rounded-md bg-[#F2F9EC] px-2 py-0.5 text-[11px] font-bold text-[#286119]">
                        5 Peran Siap Uji
                    </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    Pilih salah satu peran di bawah untuk langsung masuk ke
                    Dashboard sesuai hak aksesnya:
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2">
                    {demoAccounts.map((demo) => {
                        const IconComp = getRoleIcon(demo.role);
                        const isLoading = loadingRole === demo.role;

                        return (
                            <button
                                key={demo.role}
                                type="button"
                                disabled={loadingRole !== null}
                                onClick={() => handleQuickDemoLogin(demo.role)}
                                data-test={`demo-login-${demo.role}`}
                                className="group flex w-full cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-all duration-150 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:outline-hidden disabled:opacity-60"
                            >
                                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#F2F9EC] text-[#286119] transition-colors group-hover:border-[#4F9A2A]/30 group-hover:bg-white">
                                    {isLoading ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        <IconComp className="size-4" />
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-display text-xs font-bold text-[#10325E] transition-colors group-hover:text-[#286119] sm:text-sm">
                                            {demo.label}
                                        </span>
                                        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 transition-colors group-hover:bg-white group-hover:text-[#286119]">
                                            {demo.target_url}
                                        </span>
                                    </div>
                                    <p className="truncate text-[11px] font-medium text-slate-600">
                                        {demo.name} · {demo.email}
                                    </p>
                                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                                        {demo.description}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mb-3">
                <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    data-test="google-login-button"
                    className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#10325E] shadow-2xs transition duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99]"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="size-5 shrink-0"
                        aria-hidden="true"
                    >
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                            fill="#EA4335"
                        />
                    </svg>
                    <span>Lanjutkan dengan Google</span>
                </button>
                <div className="mt-2.5 [&_.relative.my-6]:hidden">
                    <PasskeyVerify
                        label="Masuk dengan Passkey"
                        loadingLabel="Memverifikasi..."
                    />
                </div>

                <div className="relative my-5 flex items-center justify-center">
                    <div className="w-full border-t border-slate-200" />
                    <span className="bg-white px-3 text-xs font-medium whitespace-nowrap text-slate-400">
                        atau masuk manual dengan email
                    </span>
                    <div className="w-full border-t border-slate-200" />
                </div>
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold text-[#10325E]"
                                >
                                    Alamat Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    className="h-11 rounded-xl border-slate-200"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label
                                        htmlFor="password"
                                        className="text-xs font-semibold text-[#10325E]"
                                    >
                                        Kata Sandi
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-xs font-semibold text-[#286119]"
                                            tabIndex={5}
                                        >
                                            Lupa kata sandi?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Masukkan kata sandi"
                                    className="h-11 rounded-xl border-slate-200"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label
                                    htmlFor="remember"
                                    className="text-xs text-slate-600"
                                >
                                    Ingat sesi saya di perangkat ini
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 h-11 w-full rounded-xl bg-[#3D7C20] font-semibold text-white hover:bg-[#286119]"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Masuk ke Akun
                            </Button>
                        </div>

                        <div className="text-center text-sm text-slate-500">
                            Belum memiliki akun wakif?{' '}
                            <TextLink
                                href={register()}
                                tabIndex={5}
                                className="font-semibold text-[#286119]"
                            >
                                Daftar sekarang
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Masuk ke Akun & Panel Pengurus',
    description:
        'Pilih akun demo sekali klik sesuai peran atau masuk menggunakan email Anda.',
};

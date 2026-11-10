import { router, usePage } from '@inertiajs/react';
import {
    CheckCircle2Icon,
    CheckIcon,
    CopyIcon,
    LogInIcon,
    QrCodeIcon,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { FOUNDATION_IDENTITY, PAYMENT_CHANNELS } from '@/data/mock-waqaf';
import { useClipboard } from '@/hooks/use-clipboard';
import {
    formatNumberId,
    formatRupiah,
    parseDigitsToNumber,
} from '@/lib/currency';
import { cn } from '@/lib/utils';
import { isValidIndonesianPhone } from '@/lib/waqaf-storage';
import type {
    DonationStatus,
    PaymentChannelCode,
    ProgramDetail,
    PublicDonationReceipt,
} from '@/types/waqaf';

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

interface SharedAuthProps {
    auth?: {
        user?: {
            name?: string;
            email?: string;
        } | null;
    };
    midtransClientKey?: string;
    midtransSnapUrl?: string;
    [key: string]: unknown;
}

interface DonationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    program: ProgramDetail;
    initialAmount: number;
    selectedPackageLabel?: string;
}

export function DonationModal({
    open,
    onOpenChange,
    program,
    initialAmount,
    selectedPackageLabel,
}: DonationModalProps) {
    const { props } = usePage<SharedAuthProps>();
    const user = props.auth?.user ?? null;
    const shouldReduceMotion = useReducedMotion();
    const [copiedText, copy] = useClipboard();

    const [stage, setStage] = useState<'form' | 'payment'>('form');
    const [amount, setAmount] = useState<number>(initialAmount);
    const [donorName, setDonorName] = useState<string>(() => user?.name ?? '');
    const [phone, setPhone] = useState<string>('');
    const [onBehalfOf, setOnBehalfOf] = useState<string>('');
    const [hideDonorName, setHideDonorName] = useState<boolean>(false);
    const [prayer, setPrayer] = useState<string>('');
    const [pledgeAccepted, setPledgeAccepted] = useState<boolean>(false);
    const [selectedChannelCode, setSelectedChannelCode] =
        useState<PaymentChannelCode>('qris');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [receipt, setReceipt] = useState<PublicDonationReceipt | null>(null);

    // Nested Auth Modal State for In-Place Login/Register without losing inputs
    const [currentUser, setCurrentUser] = useState<{
        name?: string;
        email?: string;
        phone?: string;
    } | null>(() => (user ? { name: user.name, email: user.email } : null));
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPhone, setRegPhone] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regPasswordConfirm, setRegPasswordConfirm] = useState('');

    useEffect(() => {
        setAmount(initialAmount);
    }, [initialAmount]);

    useEffect(() => {
        if (user?.name && !donorName) {
            setDonorName(user.name);
            setCurrentUser({ name: user.name, email: user.email });
        }
    }, [donorName, user?.name, user?.email]);

    const handleAuthLogin = async (e: FormEvent) => {
        e.preventDefault();
        setAuthLoading(true);
        setAuthError('');
        try {
            const res = await fetch('/login', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: loginEmail,
                    password: loginPassword,
                }),
            });
            if (!res.ok) {
                const data = (await res.json().catch(() => ({}))) as {
                    message?: string;
                };
                setAuthError(
                    data.message || 'Email atau kata sandi tidak sesuai.',
                );
                return;
            }
            const userName = loginEmail.split('@')[0];
            setCurrentUser({ name: userName, email: loginEmail });
            if (!donorName.trim()) {
                setDonorName(userName);
            }
            setAuthModalOpen(false);
            router.reload({ only: ['auth'] });
            toast.success(
                'Berhasil masuk! Rincian wakaf Anda tetap tersimpan.',
            );
        } catch {
            setAuthError('Gagal menghubungkan ke server.');
        } finally {
            setAuthLoading(false);
        }
    };

    const handleAuthRegister = async (e: FormEvent) => {
        e.preventDefault();
        if (regPassword !== regPasswordConfirm) {
            setAuthError('Konfirmasi kata sandi tidak cocok.');
            return;
        }
        setAuthLoading(true);
        setAuthError('');
        try {
            const res = await fetch('/register', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: regName,
                    email: regEmail,
                    phone: regPhone,
                    password: regPassword,
                    password_confirmation: regPasswordConfirm,
                }),
            });
            if (!res.ok) {
                const data = (await res.json().catch(() => ({}))) as {
                    errors?: Record<string, string[]>;
                    message?: string;
                };
                const errMsgs = data.errors
                    ? Object.values(data.errors).flat().join(', ')
                    : data.message;
                setAuthError(
                    errMsgs || 'Pendaftaran gagal. Periksa kembali data Anda.',
                );
                return;
            }
            setCurrentUser({ name: regName, email: regEmail, phone: regPhone });
            if (!donorName.trim()) {
                setDonorName(regName);
            }
            if (!phone.trim()) {
                setPhone(regPhone);
            }
            setAuthModalOpen(false);
            router.reload({ only: ['auth'] });
            toast.success('Pendaftaran berhasil dan Anda telah masuk!');
        } catch {
            setAuthError('Gagal menghubungkan ke server.');
        } finally {
            setAuthLoading(false);
        }
    };

    const handleAuthDemoWakif = async () => {
        setAuthLoading(true);
        setAuthError('');
        try {
            const res = await fetch('/auth/demo-login', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ role: 'wakif' }),
            });
            if (res.ok) {
                const wakifName = 'H. Ahmad Fauzi';
                const wakifPhone = '081234567890';
                setCurrentUser({
                    name: wakifName,
                    email: 'wakif@alfikririau.sch.id',
                    phone: wakifPhone,
                });
                if (!donorName.trim()) {
                    setDonorName(wakifName);
                }
                if (!phone.trim()) {
                    setPhone(wakifPhone);
                }
                setAuthModalOpen(false);
                router.reload({ only: ['auth'] });
                toast.success('Berhasil masuk sebagai Wakif Al-Fikri!');
            }
        } catch {
            setAuthError('Gagal masuk akun demo.');
        } finally {
            setAuthLoading(false);
        }
    };

    // Real-time lightweight status polling while modal is in payment stage and pending
    useEffect(() => {
        if (stage !== 'payment' || !receipt || receipt.status !== 'pending') {
            return;
        }

        let isPolling = true;

        const checkStatus = async () => {
            if (!isPolling || document.visibilityState === 'hidden') {
                return;
            }

            try {
                const res = await fetch(
                    `/donasi/${receipt.publicCode}/check-status`,
                    {
                        headers: { Accept: 'application/json' },
                    },
                );

                if (res.ok) {
                    const data = (await res.json()) as {
                        status: DonationStatus;
                        isPaid: boolean;
                        paidAtIso?: string;
                        certificateCode?: string;
                    };

                    if (data.isPaid || data.status !== 'pending') {
                        isPolling = false;
                        setReceipt((prev) =>
                            prev
                                ? {
                                      ...prev,
                                      status: data.status,
                                      paidAtIso:
                                          data.paidAtIso ?? prev.paidAtIso,
                                      certificateCode:
                                          data.certificateCode ??
                                          prev.certificateCode,
                                  }
                                : prev,
                        );

                        if (data.isPaid) {
                            toast.success(
                                'Alhamdulillah! Pembayaran Anda telah terverifikasi lunas.',
                            );
                            const targetCode = receipt.publicCode;
                            handleOpenChange(false);
                            router.visit(`/donasi/${targetCode}`);
                        }
                    }
                }
            } catch {
                // Ignore transient network errors
            }
        };

        const timer = window.setInterval(checkStatus, 3000);

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible' && isPolling) {
                void checkStatus();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            isPolling = false;
            window.clearInterval(timer);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
        };
    }, [stage, receipt?.publicCode, receipt?.status]);
    const currentChannel =
        PAYMENT_CHANNELS.find((c) => c.code === selectedChannelCode) ??
        PAYMENT_CHANNELS[0];

    const minAllowed = Math.max(10_000, program.minAmount);

    const handleOpenChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);
        if (!nextOpen) {
            window.setTimeout(() => {
                setStage('form');
                setReceipt(null);
                setErrors({});
            }, 200);
        }
    };

    const handleProceedToPay = async (event: FormEvent) => {
        event.preventDefault();
        const nextErrors: Record<string, string> = {};
        const trimmedName = donorName.trim();
        const donorPhone = phone.trim();
        const trimmedBehalf =
            program.akadType === 'wakaf' ? onBehalfOf.trim() : '';
        const trimmedPrayer = prayer.trim();
        const baseAmount = amount;
        const activeChannel = currentChannel;

        if (baseAmount < minAllowed) {
            nextErrors.amount = `Nominal minimum adalah ${formatRupiah(minAllowed)}.`;
        }
        if (trimmedName.length < 2) {
            nextErrors.donorName = 'Mohon isi nama lengkap (min. 2 karakter).';
        }
        if (!isValidIndonesianPhone(donorPhone)) {
            nextErrors.phone =
                'Masukkan nomor WhatsApp aktif (contoh: 081234567890).';
        }
        if (program.akadType === 'wakaf' && !pledgeAccepted) {
            nextErrors.pledgeAccepted =
                'Mohon centang persetujuan Ikrar Wakaf sebelum melanjutkan.';
        }

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        try {
            const res = await fetch('/donasi', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    programSlug: program.slug,
                    akadType: program.akadType,
                    donorName: trimmedName,
                    hideDonorName,
                    phone: donorPhone,
                    onBehalfOf: trimmedBehalf,
                    prayer: trimmedPrayer,
                    baseAmount,
                    paymentChannelCode: selectedChannelCode,
                    expiryMinutes: activeChannel.expiryMinutes,
                }),
            });

            if (res.ok) {
                const data = (await res.json()) as {
                    receipt?: PublicDonationReceipt;
                };
                if (data.receipt) {
                    setReceipt(data.receipt);
                    setStage('payment');
                    return;
                }
            } else {
                const errData = (await res.json().catch(() => ({}))) as {
                    message?: string;
                };
                toast.error(
                    errData.message ||
                        'Gagal memproses donasi. Silakan periksa kembali data Anda.',
                );
            }
        } catch {
            toast.error('Gagal menghubungi server untuk memproses donasi.');
        }
    };

    return (
        <>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent className="waqaf-public font-body-public max-h-[92dvh] max-w-xl overflow-y-auto rounded-[24px] border border-slate-200 bg-white p-5 text-[#0F1F33] shadow-2xl sm:p-7">
                    <DialogHeader className="border-b border-slate-100 pb-4 text-left">
                        <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#F2F9EC] px-2.5 py-0.5 text-xs font-bold text-[#286119] uppercase">
                                {program.akadType === 'wakaf'
                                    ? 'Akad Wakaf'
                                    : 'Akad Infaq'}
                            </span>
                            {selectedPackageLabel && (
                                <span className="truncate text-xs text-slate-500">
                                    · {selectedPackageLabel}
                                </span>
                            )}
                        </div>
                        <DialogTitle className="font-display mt-1.5 text-lg leading-snug font-extrabold text-[#10325E] sm:text-xl">
                            {stage === 'form'
                                ? `Tunaikan ${program.akadType === 'wakaf' ? 'Wakaf' : 'Infaq'}`
                                : receipt?.status === 'paid'
                                  ? 'Alhamdulillah, Pembayaran Terverifikasi'
                                  : 'Selesaikan Pembayaran QRIS / VA'}
                        </DialogTitle>
                        <DialogDescription className="line-clamp-1 text-xs text-slate-500">
                            {program.title}
                        </DialogDescription>
                    </DialogHeader>

                    <AnimatePresence mode="wait" initial={false}>
                        {stage === 'form' ? (
                            <motion.form
                                key="modal-stage-form"
                                onSubmit={(e) => void handleProceedToPay(e)}
                                noValidate
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : { opacity: 0, x: -20 }
                                }
                                animate={{ opacity: 1, x: 0 }}
                                exit={
                                    shouldReduceMotion
                                        ? undefined
                                        : { opacity: 0, x: 20 }
                                }
                                transition={{
                                    duration: 0.24,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="mt-4 space-y-4"
                            >
                                {/* Nominal Input */}
                                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                                    <label
                                        htmlFor="modal-nominal-input"
                                        className="block text-xs font-semibold text-slate-600"
                                    >
                                        Nominal{' '}
                                        {program.akadType === 'wakaf'
                                            ? 'Wakaf'
                                            : 'Infaq'}{' '}
                                        (Min. {formatRupiah(minAllowed)})
                                    </label>
                                    <div className="relative mt-1.5">
                                        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-slate-500">
                                            Rp
                                        </span>
                                        <input
                                            id="modal-nominal-input"
                                            type="text"
                                            inputMode="numeric"
                                            value={
                                                amount > 0
                                                    ? formatNumberId(amount)
                                                    : ''
                                            }
                                            onChange={(e) =>
                                                setAmount(
                                                    parseDigitsToNumber(
                                                        e.target.value,
                                                    ),
                                                )
                                            }
                                            className="font-display h-11 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-base font-bold text-[#10325E] tabular-nums focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden"
                                        />
                                    </div>
                                    {errors.amount && (
                                        <p
                                            role="alert"
                                            className="mt-1 text-xs font-medium text-red-700"
                                        >
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>

                                {/* Login Prompt or Logged-in Badge */}
                                {!currentUser ? (
                                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                                        <span className="text-slate-600">
                                            Punya akun wakif? Masuk untuk isi
                                            otomatis.
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setAuthModalOpen(true)
                                            }
                                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-bold text-[#286119] hover:underline"
                                        >
                                            <LogInIcon className="size-3.5" />
                                            <span>Masuk / Daftar</span>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#3D7C20]/25 bg-[#F2F9EC] px-3.5 py-2 text-xs text-[#286119]">
                                        <span>
                                            Terhubung sebagai{' '}
                                            <strong>{currentUser.name}</strong>
                                        </span>
                                        <span className="rounded bg-[#286119] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                            Aktif
                                        </span>
                                    </div>
                                )}

                                {/* Donor Fields */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="modal-donor-name"
                                            className="block text-xs font-semibold text-[#10325E]"
                                        >
                                            Nama Lengkap *
                                        </label>
                                        <input
                                            id="modal-donor-name"
                                            type="text"
                                            required
                                            value={donorName}
                                            onChange={(e) =>
                                                setDonorName(e.target.value)
                                            }
                                            placeholder="Nama lengkap Anda"
                                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F1F33] focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden"
                                        />
                                        {errors.donorName && (
                                            <p
                                                role="alert"
                                                className="mt-1 text-xs font-medium text-red-700"
                                            >
                                                {errors.donorName}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="modal-donor-phone"
                                            className="block text-xs font-semibold text-[#10325E]"
                                        >
                                            Nomor WhatsApp *
                                        </label>
                                        <input
                                            id="modal-donor-phone"
                                            type="tel"
                                            inputMode="tel"
                                            required
                                            value={phone}
                                            onChange={(e) =>
                                                setPhone(e.target.value)
                                            }
                                            placeholder="081234567890"
                                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F1F33] tabular-nums focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden"
                                        />
                                        {errors.phone && (
                                            <p
                                                role="alert"
                                                className="mt-1 text-xs font-medium text-red-700"
                                            >
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="modal-hide-name"
                                        checked={hideDonorName}
                                        onCheckedChange={(checked) =>
                                            setHideDonorName(checked === true)
                                        }
                                    />
                                    <label
                                        htmlFor="modal-hide-name"
                                        className="cursor-pointer text-xs text-slate-600"
                                    >
                                        Sembunyikan nama di publik sebagai{' '}
                                        <strong>Hamba Allah</strong>
                                    </label>
                                </div>

                                {program.akadType === 'wakaf' && (
                                    <div>
                                        <label
                                            htmlFor="modal-on-behalf"
                                            className="block text-xs font-semibold text-[#10325E]"
                                        >
                                            Wakaf atas nama (orang tua /
                                            keluarga) - Opsional
                                        </label>
                                        <input
                                            id="modal-on-behalf"
                                            type="text"
                                            value={onBehalfOf}
                                            onChange={(e) =>
                                                setOnBehalfOf(e.target.value)
                                            }
                                            placeholder="Contoh: Almarhum H. Abdullah"
                                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F1F33] focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label
                                        htmlFor="modal-prayer"
                                        className="block text-xs font-semibold text-[#10325E]"
                                    >
                                        Doa Singkat (Opsional)
                                    </label>
                                    <input
                                        id="modal-prayer"
                                        type="text"
                                        maxLength={240}
                                        value={prayer}
                                        onChange={(e) =>
                                            setPrayer(e.target.value)
                                        }
                                        placeholder="Tuliskan doa kebaikan..."
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F1F33] focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden"
                                    />
                                </div>

                                {/* Payment Method Selection (QRIS Default) */}
                                <div>
                                    <p className="text-xs font-semibold text-[#10325E]">
                                        Metode Pembayaran
                                    </p>
                                    <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                        {PAYMENT_CHANNELS.slice(0, 6).map(
                                            (channel) => {
                                                const selected =
                                                    selectedChannelCode ===
                                                    channel.code;

                                                return (
                                                    <button
                                                        key={channel.code}
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedChannelCode(
                                                                channel.code,
                                                            )
                                                        }
                                                        className={cn(
                                                            'flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors',
                                                            selected
                                                                ? 'border-[#0B2216] bg-[#0B2216] text-white'
                                                                : 'border-slate-200 bg-white text-[#10325E] hover:border-[#0B2216]',
                                                        )}
                                                    >
                                                        <span className="truncate">
                                                            {channel.code ===
                                                            'qris'
                                                                ? 'QRIS Otomatis'
                                                                : channel.label.replace(
                                                                      ' Virtual Account',
                                                                      ' VA',
                                                                  )}
                                                        </span>
                                                    </button>
                                                );
                                            },
                                        )}
                                    </div>
                                </div>

                                {/* Ikrar Wakaf Digital */}
                                {program.akadType === 'wakaf' && (
                                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                                        <p
                                            dir="rtl"
                                            lang="ar"
                                            className="font-arabic text-right text-xl leading-loose text-[#0F1F33]"
                                        >
                                            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ · وَقَفْتُ هَذَا
                                            الْمَالَ لِلَّهِ تَعَالَى
                                        </p>
                                        <div className="mt-2 flex items-start gap-2.5">
                                            <Checkbox
                                                id="modal-pledge-check"
                                                checked={pledgeAccepted}
                                                onCheckedChange={(checked) =>
                                                    setPledgeAccepted(
                                                        checked === true,
                                                    )
                                                }
                                                className="mt-0.5"
                                            />
                                            <label
                                                htmlFor="modal-pledge-check"
                                                className="cursor-pointer text-xs leading-relaxed text-slate-700"
                                            >
                                                Saya menyatakan Ikrar Wakaf
                                                sebesar{' '}
                                                <strong className="font-bold text-[#10325E] tabular-nums">
                                                    {formatRupiah(amount)}
                                                </strong>{' '}
                                                {onBehalfOf.trim()
                                                    ? `atas nama ${onBehalfOf.trim()} `
                                                    : ''}
                                                karena Allah Ta'ala. *
                                            </label>
                                        </div>
                                        {errors.pledgeAccepted && (
                                            <p
                                                role="alert"
                                                className="mt-1.5 text-xs font-semibold text-red-700"
                                            >
                                                {errors.pledgeAccepted}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3D7C20] px-6 text-sm font-bold text-white transition hover:bg-[#286119] active:scale-[0.99]"
                                >
                                    <QrCodeIcon className="size-4" />
                                    <span>
                                        Lanjut Bayar ({formatRupiah(amount)})
                                    </span>
                                </button>
                            </motion.form>
                        ) : (
                            receipt && (
                                <motion.div
                                    key="modal-stage-payment"
                                    initial={
                                        shouldReduceMotion
                                            ? false
                                            : { opacity: 0, x: 20 }
                                    }
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={
                                        shouldReduceMotion
                                            ? undefined
                                            : { opacity: 0, x: -20 }
                                    }
                                    transition={{
                                        duration: 0.24,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="mt-4 space-y-4"
                                >
                                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-xs">
                                        <div>
                                            <span className="text-slate-500">
                                                Invoice:{' '}
                                            </span>
                                            <strong className="font-display text-[#10325E] tabular-nums">
                                                {receipt.invoiceNo}
                                            </strong>
                                        </div>
                                        <span className="font-display text-base font-extrabold text-[#286119] tabular-nums">
                                            {formatRupiah(receipt.totalAmount)}
                                        </span>
                                    </div>

                                    {receipt.status === 'pending' ? (
                                        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center">
                                            {receipt.paymentChannelCode ===
                                            'qris' ? (
                                                <>
                                                    <p className="font-display text-sm font-bold text-[#10325E]">
                                                        Pindai Kode QRIS
                                                        Nasional Otomatis
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        Merchant:{' '}
                                                        {
                                                            FOUNDATION_IDENTITY.waqafBodyName
                                                        }
                                                    </p>
                                                    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
                                                        <img
                                                            src={
                                                                receipt.qrImageUrl ||
                                                                `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(receipt.paymentCode)}`
                                                            }
                                                            alt="Kode QRIS Nasional"
                                                            className="size-44 rounded-lg object-contain"
                                                        />
                                                    </div>
                                                    <p className="mt-2 text-xs text-slate-500">
                                                        Buka aplikasi mobile
                                                        banking syariah (BSI
                                                        Mobile, Muamalat DIN)
                                                        atau e-wallet Anda lalu
                                                        scan QRIS di atas.
                                                    </p>
                                                    <div className="mt-3 flex w-full justify-center">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void copy(
                                                                    receipt.paymentCode,
                                                                )
                                                            }
                                                            className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                                                        >
                                                            <CopyIcon className="size-3.5" />
                                                            <span>
                                                                {copiedText ===
                                                                receipt.paymentCode
                                                                    ? 'Kode QRIS Tersalin'
                                                                    : 'Salin String QRIS untuk Simulator'}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="w-full text-left">
                                                    <p className="text-xs text-slate-500">
                                                        {currentChannel.label}
                                                    </p>
                                                    <div className="mt-2 flex items-center justify-between gap-2">
                                                        <p className="font-display text-lg font-bold tracking-wider text-[#10325E] tabular-nums">
                                                            {
                                                                receipt.paymentCode
                                                            }
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void copy(
                                                                    receipt.paymentCode,
                                                                )
                                                            }
                                                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-[#10325E]"
                                                        >
                                                            {copiedText ===
                                                            receipt.paymentCode ? (
                                                                <>
                                                                    <CheckIcon className="size-3.5 text-[#286119]" />
                                                                    <span>
                                                                        Tersalin
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CopyIcon className="size-3.5" />
                                                                    <span>
                                                                        Salin
                                                                    </span>
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-[#3D7C20]/30 bg-[#F2F9EC] p-5 text-center">
                                            <CheckCircle2Icon className="mx-auto size-10 text-[#286119]" />
                                            <p className="font-display mt-2 text-base font-bold text-[#10325E]">
                                                Jazakumullahu Khairan Katsiran
                                            </p>
                                            <p className="mt-1 text-xs text-slate-600">
                                                Setoran {program.akadType}{' '}
                                                sebesar{' '}
                                                <strong className="tabular-nums">
                                                    {formatRupiah(
                                                        receipt.baseAmount,
                                                    )}
                                                </strong>{' '}
                                                {receipt.onBehalfOf
                                                    ? `atas nama ${receipt.onBehalfOf} `
                                                    : ''}
                                                telah diterima utuh.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2.5 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onOpenChange(false);
                                                router.visit(
                                                    `/donasi/${receipt.publicCode}`,
                                                );
                                            }}
                                            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#3D7C20] px-4 text-xs font-bold text-white transition hover:bg-[#286119]"
                                        >
                                            <span>
                                                {receipt.status === 'paid' &&
                                                receipt.akadType === 'wakaf'
                                                    ? 'Cetak Sertifikat Wakaf'
                                                    : 'Buka Halaman Status & Bukti'}
                                            </span>
                                        </button>
                                    </div>
                                </motion.div>
                            )
                        )}
                    </AnimatePresence>
                </DialogContent>
            </Dialog>

            {/* Modal Auth Inline (Login / Register / Demo) Tanpa Refresh Halaman */}
            <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
                <DialogContent className="waqaf-public font-body-public max-h-[90dvh] max-w-md overflow-y-auto rounded-[24px] border border-slate-200 bg-white p-6 text-[#0F1F33] shadow-2xl">
                    <DialogHeader className="border-b border-slate-100 pb-3 text-left">
                        <DialogTitle className="font-display text-lg font-bold text-[#10325E]">
                            {authTab === 'login'
                                ? 'Masuk ke Akun Wakif'
                                : 'Daftar Akun Wakif Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            Masuk untuk mengisi data secara otomatis dan
                            menyimpan riwayat kuitansi amal jariyah Anda.
                            Seluruh nilai yang sudah Anda isi tetap tersimpan.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Tab Selector */}
                    <div className="mt-3 flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => {
                                setAuthTab('login');
                                setAuthError('');
                            }}
                            className={cn(
                                'flex-1 cursor-pointer rounded-lg py-1.5 transition-colors',
                                authTab === 'login'
                                    ? 'bg-white text-[#286119] shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900',
                            )}
                        >
                            Masuk (Login)
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setAuthTab('register');
                                setAuthError('');
                            }}
                            className={cn(
                                'flex-1 cursor-pointer rounded-lg py-1.5 transition-colors',
                                authTab === 'register'
                                    ? 'bg-white text-[#286119] shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900',
                            )}
                        >
                            Daftar (Register)
                        </button>
                    </div>

                    {authError && (
                        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                            {authError}
                        </div>
                    )}

                    {authTab === 'login' ? (
                        <form
                            onSubmit={(e) => void handleAuthLogin(e)}
                            className="mt-4 space-y-3.5"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={loginEmail}
                                    onChange={(e) =>
                                        setLoginEmail(e.target.value)
                                    }
                                    placeholder="nama@email.com"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Kata Sandi
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={loginPassword}
                                    onChange={(e) =>
                                        setLoginPassword(e.target.value)
                                    }
                                    placeholder="Masukkan kata sandi"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={authLoading}
                                className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-[#286119] text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1f4d13] disabled:opacity-50"
                            >
                                {authLoading
                                    ? 'Memproses...'
                                    : 'Masuk Sekarang'}
                            </button>

                            <div className="relative my-3 text-center">
                                <span className="bg-white px-2 text-[11px] text-slate-400">
                                    atau masuk instan
                                </span>
                                <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-slate-200" />
                            </div>

                            <button
                                type="button"
                                onClick={() => void handleAuthDemoWakif()}
                                disabled={authLoading}
                                className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                            >
                                <span>Masuk Demo Wakif (1-Klik)</span>
                            </button>
                        </form>
                    ) : (
                        <form
                            onSubmit={(e) => void handleAuthRegister(e)}
                            className="mt-4 space-y-3"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={regName}
                                    onChange={(e) => setRegName(e.target.value)}
                                    placeholder="Contoh: H. Ahmad Fauzi"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={regEmail}
                                    onChange={(e) =>
                                        setRegEmail(e.target.value)
                                    }
                                    placeholder="nama@email.com"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Nomor WhatsApp *
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={regPhone}
                                    onChange={(e) =>
                                        setRegPhone(e.target.value)
                                    }
                                    placeholder="081234567890"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Kata Sandi *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={regPassword}
                                    onChange={(e) =>
                                        setRegPassword(e.target.value)
                                    }
                                    placeholder="Min. 8 karakter"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Konfirmasi Kata Sandi *
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={regPasswordConfirm}
                                    onChange={(e) =>
                                        setRegPasswordConfirm(e.target.value)
                                    }
                                    placeholder="Ulangi kata sandi"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs focus:border-[#286119] focus:outline-hidden"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={authLoading}
                                className="mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-[#286119] text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1f4d13] disabled:opacity-50"
                            >
                                {authLoading
                                    ? 'Mendaftarkan...'
                                    : 'Daftar & Langsung Masuk'}
                            </button>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

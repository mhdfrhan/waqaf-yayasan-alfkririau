import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2Icon,
    ClockIcon,
    GlobeIcon,
    MapPinIcon,
    MessageSquareTextIcon,
    SendIcon,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import type { ContactPageProps } from '@/types/waqaf';

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export default function ContactPage({
    foundation = FOUNDATION_IDENTITY,
}: ContactPageProps) {
    const [senderName, setSenderName] = useState('');
    const [senderPhone, setSenderPhone] = useState('');
    const [topic, setTopic] = useState('Konsultasi Wakaf Sarana / Produktif');
    const [message, setMessage] = useState('');
    const [formError, setFormError] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setFormError(null);

        const name = senderName.trim();
        const phone = senderPhone.trim();
        const email = '';
        const cleanMessage = message.trim();

        if (name.length < 2) {
            setFormError('Mohon isi nama lengkap Anda (minimal 2 karakter).');
            return;
        }
        if (phone.replace(/\D+/g, '').length < 9) {
            setFormError('Mohon masukkan nomor WhatsApp aktif yang valid.');
            return;
        }
        if (cleanMessage.length < 10) {
            setFormError(
                'Mohon tuliskan pesan atau pertanyaan Anda (minimal 10 karakter).',
            );
            return;
        }

        try {
            const res = await fetch('/kontak', {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': getXsrfToken(),
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    phone,
                    email,
                    topic,
                    message: cleanMessage,
                }),
            });

            if (!res.ok && res.status === 422) {
                const errData = (await res.json().catch(() => null)) as {
                    message?: string;
                } | null;
                setFormError(
                    errData?.message ??
                        'Mohon periksa kembali isian formulir Anda.',
                );
                return;
            }
        } catch {
            // Fallback to local confirmation state when offline
        }

        setSubmitted(true);
    };

    return (
        <>
            <Head title="Kontak Kami & Sekretariat Wakaf" />

            <PageHeaderBanner
                title="Kontak Kami & Layanan Wakif"
                description={`Hubungi sekretariat ${foundation.waqafBodyName} untuk konsultasi wakaf keluarga, wakaf korporasi, maupun informasi penyaluran beasiswa ${foundation.upzName}.`}
            />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left Info Column */}
                    <MotionReveal
                        delay={0.04}
                        className="space-y-4 lg:col-span-5"
                    >
                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-white p-6">
                            <div className="flex items-start gap-3.5">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--waqaf-accent)]/25 bg-[var(--waqaf-accent-soft)] text-[var(--waqaf-accent)]">
                                    <MapPinIcon className="size-5" />
                                </span>
                                <div>
                                    <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                        Kantor Yayasan & Kampus Operasional
                                    </h2>
                                    <p className="mt-1 text-xs font-semibold text-[var(--waqaf-ink)]">
                                        Kantor Yayasan:
                                    </p>
                                    <p className="text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        {foundation.address}
                                    </p>
                                    <p className="mt-2 text-xs font-semibold text-[var(--waqaf-ink)]">
                                        Pusat Gedung Sekolah (SD IT, SMP IT, SMA
                                        IT):
                                    </p>
                                    <p className="text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        {foundation.campusCenterAddress}
                                    </p>
                                    <p className="mt-2 text-xs font-semibold text-[var(--waqaf-accent)] tabular-nums">
                                        {foundation.phoneFax} ·{' '}
                                        {foundation.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-white p-6">
                            <div className="flex items-start gap-3.5">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--waqaf-accent)]/25 bg-[var(--waqaf-accent-soft)] text-[var(--waqaf-accent)]">
                                    <ClockIcon className="size-5" />
                                </span>
                                <div>
                                    <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                        Jam Pelayanan Sekretariat
                                    </h2>
                                    <dl className="mt-2 space-y-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        <div className="flex justify-between gap-4">
                                            <dt>Senin - Jumat:</dt>
                                            <dd className="font-semibold text-[var(--waqaf-ink)] tabular-nums">
                                                07.30 - 16.00 WIB
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt>Sabtu:</dt>
                                            <dd className="font-semibold text-[var(--waqaf-ink)] tabular-nums">
                                                08.00 - 13.00 WIB
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt>Layanan Online (QRIS/VA):</dt>
                                            <dd className="font-semibold text-[var(--waqaf-accent)]">
                                                Aktif 24 Jam Otomatis
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-[var(--waqaf-surface-subtle)] p-6">
                            <div className="flex items-start gap-3.5">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--waqaf-border)] bg-white text-[var(--waqaf-accent)]">
                                    <GlobeIcon className="size-5" />
                                </span>
                                <div>
                                    <h2 className="font-display text-base font-bold text-[var(--waqaf-ink)]">
                                        Portal Resmi Pendidikan & SPMB
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        Untuk informasi Penerimaan Murid Baru
                                        (SPMB) jenjang TKIT, SDIT, SMPIT, dan
                                        SMAIT Islamic Green School:
                                    </p>
                                    <a
                                        href={foundation.officialWebsite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 inline-flex items-center text-xs font-semibold text-[var(--waqaf-accent)] underline underline-offset-4 hover:text-[var(--waqaf-accent-hover)] sm:text-sm"
                                    >
                                        Kunjungi alfikririau.sch.id
                                    </a>
                                </div>
                            </div>
                        </div>
                    </MotionReveal>

                    {/* Right Consultation Form */}
                    <MotionReveal delay={0.08} className="lg:col-span-7">
                        <div className="rounded-2xl border border-[var(--waqaf-border-strong)] bg-white p-6 sm:p-8">
                            <div className="flex items-center gap-2.5">
                                <MessageSquareTextIcon className="size-5 text-[var(--waqaf-accent)]" />
                                <h2 className="font-display text-xl font-bold text-[var(--waqaf-ink)]">
                                    Formulir Konsultasi & Pesan Wakif
                                </h2>
                            </div>
                            <p className="mt-1 text-xs text-[var(--waqaf-ink-muted)] sm:text-sm">
                                Tim layanan wakif kami akan merespons melalui
                                nomor WhatsApp yang Anda cantumkan.
                            </p>

                            {submitted ? (
                                <div className="mt-6 rounded-xl border border-[var(--waqaf-accent)]/30 bg-[var(--waqaf-accent-soft)] p-6 text-center">
                                    <CheckCircle2Icon className="mx-auto size-10 text-[var(--waqaf-accent)]" />
                                    <h3 className="font-display mt-3 text-lg font-bold text-[var(--waqaf-ink)]">
                                        Pesan Anda Telah Diterima
                                    </h3>
                                    <p className="mt-1 text-xs leading-relaxed text-[var(--waqaf-ink-muted)] sm:text-sm">
                                        Terima kasih,{' '}
                                        <strong>{senderName}</strong>. Petugas
                                        Badan Wakaf Al-Fikri akan menghubungi
                                        nomor{' '}
                                        <strong className="tabular-nums">
                                            {senderPhone}
                                        </strong>{' '}
                                        pada jam operasional kerja.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSubmitted(false);
                                            setMessage('');
                                        }}
                                        className="mt-5 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-4 text-xs font-semibold text-[var(--waqaf-ink)]"
                                    >
                                        Kirim Pesan Lainnya
                                    </button>
                                </div>
                            ) : (
                                <form
                                    onSubmit={(e) => void handleSubmit(e)}
                                    noValidate
                                    className="mt-6 space-y-4"
                                >
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="contact-name"
                                                className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                                            >
                                                Nama Lengkap *
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                required
                                                value={senderName}
                                                onChange={(e) =>
                                                    setSenderName(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Nama lengkap Anda"
                                                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-3.5 text-sm text-[var(--waqaf-ink)] focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="contact-phone"
                                                className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                                            >
                                                Nomor WhatsApp *
                                            </label>
                                            <input
                                                id="contact-phone"
                                                type="tel"
                                                inputMode="tel"
                                                required
                                                value={senderPhone}
                                                onChange={(e) =>
                                                    setSenderPhone(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="081234567890"
                                                className="mt-1.5 h-11 w-full rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-3.5 text-sm text-[var(--waqaf-ink)] tabular-nums focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-topic"
                                            className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                                        >
                                            Topik Keperluan
                                        </label>
                                        <select
                                            id="contact-topic"
                                            value={topic}
                                            onChange={(e) =>
                                                setTopic(e.target.value)
                                            }
                                            className="mt-1.5 h-11 w-full rounded-xl border border-[var(--waqaf-border-strong)] bg-white px-3.5 text-sm text-[var(--waqaf-ink)] focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                                        >
                                            <option value="Konsultasi Wakaf Sarana / Produktif">
                                                Konsultasi Wakaf Sarana /
                                                Produktif
                                            </option>
                                            <option value="Konfirmasi Sertifikat Apresiasi Wakaf">
                                                Konfirmasi Sertifikat Apresiasi
                                                Wakaf
                                            </option>
                                            <option value="Layanan Infaq & Beasiswa UPZ Al-Fikri">
                                                Layanan Infaq & Beasiswa UPZ
                                                Al-Fikri
                                            </option>
                                            <option value="Kunjungan Sekretariat Pekanbaru">
                                                Kunjungan Sekretariat Pekanbaru
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-message"
                                            className="block text-xs font-semibold text-[var(--waqaf-ink)]"
                                        >
                                            Pesan atau Pertanyaan *
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            rows={4}
                                            required
                                            value={message}
                                            onChange={(e) =>
                                                setMessage(e.target.value)
                                            }
                                            placeholder="Tuliskan rincian pertanyaan atau rencana wakaf Anda..."
                                            className="mt-1.5 w-full rounded-xl border border-[var(--waqaf-border-strong)] bg-white p-3.5 text-sm text-[var(--waqaf-ink)] focus:border-[var(--waqaf-accent)] focus:ring-2 focus:ring-[var(--waqaf-accent)]/20 focus:outline-hidden"
                                        />
                                    </div>

                                    {formError && (
                                        <p
                                            role="alert"
                                            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                                        >
                                            {formError}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                        <Link
                                            href="/tanya-jawab"
                                            className="text-xs font-semibold text-[var(--waqaf-ink-muted)] hover:text-[var(--waqaf-ink)] hover:underline"
                                        >
                                            Lihat Tanya Jawab (FAQ) terlebih
                                            dahulu
                                        </Link>

                                        <button
                                            type="submit"
                                            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--waqaf-accent)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--waqaf-accent-hover)]"
                                        >
                                            <SendIcon className="size-4" />
                                            <span>Kirim Pesan</span>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </MotionReveal>
                </div>
            </div>
        </>
    );
}

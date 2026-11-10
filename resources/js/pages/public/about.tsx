import { Head, Link } from '@inertiajs/react';
import {
    ArrowRightIcon,
    BookOpenIcon,
    FileCheck2Icon,
    HelpCircleIcon,
    MailIcon,
    MapPinIcon,
    MessageSquareIcon,
    PhoneIcon,
    ShieldCheckIcon,
    UserCheckIcon,
} from 'lucide-react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import type { AboutPageProps } from '@/types/waqaf';

export default function AboutPage({
    foundation = FOUNDATION_IDENTITY,
}: AboutPageProps) {
    return (
        <>
            <Head title="Profil & Identitas Legalitas Yayasan" />

            <PageHeaderBanner
                title={foundation.name}
                description={
                    <>
                        Lembaga pengelola wakaf dan penyelenggara pendidikan
                        Islam Terpadu berkonsep{' '}
                        <strong className="font-semibold text-white">
                            "Islamic Green School"
                        </strong>{' '}
                        yang mengintegrasikan penguatan karakter Islami, hafalan
                        Al-Qur'an, wawasan lingkungan, dan penguasaan teknologi.
                    </>
                }
            />

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Identitas Legalitas Resmi & Profil Grid */}
                <MotionReveal>
                    <section
                        aria-labelledby="heading-identitas-legalitas"
                        className="grid grid-cols-1 gap-8 lg:grid-cols-12"
                    >
                        {/* Official Legal Identity Table Card */}
                        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(16,50,94,0.12)] sm:p-8 lg:col-span-7">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#F2F9EC] text-[#286119]">
                                    <FileCheck2Icon className="size-5" />
                                </span>
                                <div>
                                    <h2
                                        id="heading-identitas-legalitas"
                                        className="font-display text-xl font-bold text-[#10325E]"
                                    >
                                        Identitas Legalitas Resmi Yayasan
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Berdasarkan data resmi Kemendikdasmen &
                                        Kementerian Hukum dan HAM RI
                                    </p>
                                </div>
                            </div>

                            <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Nama Resmi
                                    </dt>
                                    <dd className="font-display font-bold text-[#10325E] sm:col-span-7">
                                        {foundation.name}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Nomor Akta Pendirian Yayasan
                                    </dt>
                                    <dd className="font-semibold text-[#10325E] tabular-nums sm:col-span-7">
                                        {foundation.deedNumber}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Tanggal Pendirian
                                    </dt>
                                    <dd className="font-semibold text-[#10325E] sm:col-span-7">
                                        {foundation.foundedDateLabel}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Nomor SK Pengesahan Menkumham
                                    </dt>
                                    <dd className="font-display font-bold text-[#286119] tabular-nums sm:col-span-7">
                                        {foundation.kemenkumhamDecree}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Tanggal SK Menkumham
                                    </dt>
                                    <dd className="font-semibold text-[#10325E] sm:col-span-7">
                                        {foundation.kemenkumhamDateLabel}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Pimpinan / Ketua Yayasan
                                    </dt>
                                    <dd className="flex items-center gap-1.5 font-bold text-[#10325E] sm:col-span-7">
                                        <UserCheckIcon className="size-4 shrink-0 text-[#3D7C20]" />
                                        <span>{foundation.leaderName}</span>
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Alamat Kantor Yayasan
                                    </dt>
                                    <dd className="leading-relaxed font-medium text-[#10325E] sm:col-span-7">
                                        {foundation.address}
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Nomor Telepon / Fax
                                    </dt>
                                    <dd className="flex items-center gap-1.5 font-semibold text-[#10325E] tabular-nums sm:col-span-7">
                                        <PhoneIcon className="size-3.5 shrink-0 text-[#3D7C20]" />
                                        <span>{foundation.phoneFax}</span>
                                    </dd>
                                </div>
                                <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                                    <dt className="text-slate-500 sm:col-span-5">
                                        Email Resmi
                                    </dt>
                                    <dd className="flex items-center gap-1.5 font-semibold text-[#286119] sm:col-span-7">
                                        <MailIcon className="size-3.5 shrink-0 text-[#3D7C20]" />
                                        <a
                                            href={`mailto:${foundation.email}`}
                                            className="hover:underline"
                                        >
                                            {foundation.email}
                                        </a>
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Konsep Islamic Green School & Pusat Kampus */}
                        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                            <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(16,50,94,0.12)] sm:p-8">
                                <h2 className="font-display text-xl font-bold text-[#10325E]">
                                    Islamic Green School Al-Fikri
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                    Di bawah naungan{' '}
                                    <strong className="font-semibold text-[#10325E]">
                                        {foundation.name}
                                    </strong>
                                    , unit pendidikan berbasis Islam Terpadu
                                    dikembangkan dengan konsep{' '}
                                    <strong className="font-semibold text-[#286119]">
                                        "Islamic Green School"
                                    </strong>
                                    . Sekolah-sekolah ini mengintegrasikan
                                    penguatan karakter Islami, hafalan
                                    Al-Qur'an, wawasan lingkungan, dan
                                    penguasaan teknologi.
                                </p>

                                <div className="mt-5 rounded-2xl border border-[#A5D27F]/60 bg-[#EFF7EA] p-4">
                                    <div className="flex items-start gap-2.5">
                                        <MapPinIcon className="mt-0.5 size-4 shrink-0 text-[#286119]" />
                                        <div>
                                            <p className="font-display text-xs font-bold text-[#10325E] uppercase">
                                                Pusat Gedung Operasional Sekolah
                                            </p>
                                            <p className="mt-1 text-xs leading-relaxed text-slate-700">
                                                Mayoritas gedung operasional
                                                sekolah (seperti SD IT, SMP IT,
                                                dan SMA IT) berpusat di{' '}
                                                <strong>
                                                    {
                                                        foundation.campusCenterAddress
                                                    }
                                                </strong>
                                                .
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_-18px_rgba(16,50,94,0.12)]">
                                <div className="flex items-center gap-2">
                                    <BookOpenIcon className="size-5 text-[#3D7C20]" />
                                    <h3 className="font-display text-base font-bold text-[#10325E]">
                                        Pemisahan Akad Wakaf & Infaq
                                    </h3>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                                    Melalui{' '}
                                    <strong>{foundation.waqafBodyName}</strong>,
                                    pokok dana wakaf dijaga 100% utuh untuk
                                    pembangunan sarana fisik sekolah & masjid,
                                    sedangkan dana infaq disalurkan langsung
                                    melalui{' '}
                                    <strong>{foundation.upzName}</strong>.
                                </p>
                            </div>
                        </div>
                    </section>
                </MotionReveal>

                {/* Unit-unit Pendidikan Formal */}
                <MotionReveal delay={0.08}>
                    <section
                        aria-labelledby="heading-unit-pendidikan"
                        className="mt-14"
                    >
                        <div className="max-w-3xl">
                            <h2
                                id="heading-unit-pendidikan"
                                className="font-display text-2xl font-extrabold text-[#10325E] sm:text-3xl"
                            >
                                Unit Pendidikan Yayasan Wakaf Islam Al-Fikri
                                Riau
                            </h2>
                            <p className="mt-1.5 text-sm text-slate-600">
                                Empat jenjang pendidikan formal yang menjadi
                                penerima manfaat langsung program wakaf sarana
                                dan beasiswa pendidikan:
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                            {foundation.educationUnits.map((unit) => (
                                <article
                                    key={unit.code}
                                    className="group flex flex-col justify-between rounded-[24px] border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_8px_24px_rgba(40,97,25,0.06)]"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="inline-block rounded-lg border border-[#3D7C20]/25 bg-[#F2F9EC] px-3 py-1 text-xs font-bold text-[#286119] transition-colors group-hover:bg-white">
                                                {unit.code}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-500">
                                                {unit.levelLabel}
                                            </span>
                                        </div>

                                        <h3 className="font-display mt-3.5 text-lg font-bold text-[#10325E] transition-colors group-hover:text-[#286119] sm:text-xl">
                                            {unit.name}
                                        </h3>

                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {unit.focus}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500 transition-colors group-hover:border-[#4F9A2A]/20">
                                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-[#3D7C20]" />
                                        <span>{unit.location}</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </MotionReveal>

                {/* Quick Navigation Cards */}
                <MotionReveal delay={0.1}>
                    <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Link
                            href="/tanya-jawab"
                            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 font-semibold text-[#10325E] transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                        >
                            <span className="flex items-center gap-3">
                                <HelpCircleIcon className="size-5 text-[#3D7C20]" />
                                <span className="text-sm">
                                    Tanya Jawab (FAQ)
                                </span>
                            </span>
                            <ArrowRightIcon className="size-4 text-slate-400 transition-colors group-hover:text-[#286119]" />
                        </Link>

                        <Link
                            href="/kontak"
                            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 font-semibold text-[#10325E] transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                        >
                            <span className="flex items-center gap-3">
                                <MessageSquareIcon className="size-5 text-[#3D7C20]" />
                                <span className="text-sm">
                                    Kontak & Sekretariat
                                </span>
                            </span>
                            <ArrowRightIcon className="size-4 text-slate-400 transition-colors group-hover:text-[#286119]" />
                        </Link>

                        <Link
                            href="/kebijakan-privasi"
                            className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 font-semibold text-[#10325E] transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC] hover:text-[#286119]"
                        >
                            <span className="flex items-center gap-3">
                                <ShieldCheckIcon className="size-5 text-[#3D7C20]" />
                                <span className="text-sm">
                                    Kebijakan Privasi & S&K
                                </span>
                            </span>
                            <ArrowRightIcon className="size-4 text-slate-400 transition-colors group-hover:text-[#286119]" />
                        </Link>
                    </div>
                </MotionReveal>
            </div>
        </>
    );
}

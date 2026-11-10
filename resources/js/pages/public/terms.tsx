import { Head, Link } from '@inertiajs/react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import type { TermsPageProps } from '@/types/waqaf';

const TERMS_SECTIONS = [
    {
        title: '1. Kedudukan Pengelola (Nazhir & UPZ)',
        body: 'Platform ini dikelola secara resmi oleh Badan Wakaf Al-Fikri dan Unit Pengumpul Zakat (UPZ) Al-Fikri di bawah naungan Yayasan Wakaf Islam Al-Fikri Riau (SK Menkumham RI Nomor AHU-6809.AH.01.04.TAHUN 2011 tanggal 19 Oktober 2011, Akta Pendirian Nomor 19 tanggal 18 Juni 2010, Pimpinan Yayasan H. Abdul Rasyid Suharto Pua Upa, M.Ed).',
    },
    {
        title: '2. Ketentuan Akad Wakaf dan Akad Infaq',
        body: 'Setiap program pada katalog mencantumkan jenis akad secara eksplisit. Pada program berakad Wakaf, wakif menyetujui pernyataan Ikrar Wakaf Digital dan pokok dana dibukukan 100% utuh untuk perwujudan aset pendidikan/ibadah berumur panjang. Pada program berakad Infaq, dana disalurkan habis pakai untuk beasiswa siswa yatim/dhuafa dan kegiatan dakwah.',
    },
    {
        title: '3. Pembayaran Otomatis (QRIS & Virtual Account)',
        body: 'Pembayaran diproses secara otomatis melalui sistem pembayaran digital resmi (QRIS Nasional & Virtual Account Bank Syariah seperti BSI dan Bank Muamalat) tanpa potongan terhadap nominal pokok wakaf maupun infaq yang Anda niatkan.',
    },
    {
        title: '4. Bukti Setoran & Sertifikat Apresiasi Wakaf',
        body: 'Setiap transaksi yang telah berstatus Lunas Terverifikasi berhak mengunduh atau mencetak Bukti Setoran resmi. Khusus transaksi berakad Wakaf, sistem menerbitkan Sertifikat Apresiasi Wakaf dengan nomor registrasi unik yang mencantumkan nama wakif atau nama pihak yang diniatkan (Wakaf atas nama).',
    },
    {
        title: '5. Koreksi Data & Layanan Pengaduan',
        body: 'Apabila terdapat kekeliruan penulisan nama pada Sertifikat Apresiasi Wakaf atau kendala teknis verifikasi pembayaran, wakif dapat menghubungi sekretariat melalui halaman Kontak Kami dengan menyertakan Nomor Referensi Invoice dan Nomor WhatsApp terdaftar.',
    },
] as const;

export default function TermsPage({
    foundation = FOUNDATION_IDENTITY,
}: TermsPageProps) {
    return (
        <>
            <Head title="Syarat dan Ketentuan Layanan Wakaf" />

            <PageHeaderBanner
                title="Syarat dan Ketentuan Wakaf & Infaq"
                description={`Pedoman pelaksanaan akad, penyaluran dana, dan penerbitan dokumen bukti setoran di lingkungan ${foundation.name}.`}
                maxWidthClassName="max-w-4xl"
            />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mt-8 space-y-4">
                    {TERMS_SECTIONS.map((section, idx) => (
                        <MotionReveal key={section.title} delay={idx * 0.03}>
                            <section className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/80">
                                <h2 className="font-display text-base font-bold text-[#10325E] transition-colors group-hover:text-[#286119] sm:text-lg">
                                    {section.title}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {section.body}
                                </p>
                            </section>
                        </MotionReveal>
                    ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--waqaf-border)] bg-[var(--waqaf-surface-subtle)] p-5 text-xs">
                    <span className="text-[var(--waqaf-ink-muted)]">
                        Lihat juga aturan pelindungan data pribadi donatur:
                    </span>
                    <Link
                        href="/kebijakan-privasi"
                        className="font-semibold text-[var(--waqaf-accent)] hover:underline"
                    >
                        Buka Kebijakan Privasi (UU PDP) →
                    </Link>
                </div>
            </div>
        </>
    );
}

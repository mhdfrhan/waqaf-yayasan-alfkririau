import { Head, Link } from '@inertiajs/react';
import { MotionReveal } from '@/components/waqaf/motion-reveal';
import { PageHeaderBanner } from '@/components/waqaf/page-header-banner';
import { FOUNDATION_IDENTITY } from '@/data/mock-waqaf';
import type { PrivacyPageProps } from '@/types/waqaf';

const PRIVACY_SECTIONS = [
    {
        title: '1. Kepatuhan terhadap UU Pelindungan Data Pribadi (UU PDP)',
        body: 'Yayasan Wakaf Islam Al Fikri Riau berkomitmen melindungi privasi wakif dan donatur sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Data kontak pribadi tidak pernah diperjualbelikan atau ditampilkan pada halaman publik.',
    },
    {
        title: '2. Data yang Dikumpulkan Saat Berwakaf / Berinfaq',
        body: 'Kami hanya mengumpulkan data minimum yang diperlukan untuk keabsahan akad dan penerbitan bukti setoran: Nama Lengkap (dengan opsi disamarkan sebagai Hamba Allah di ruang publik), Nomor WhatsApp aktif, Alamat Email (opsional), serta catatan doa atau nama pihak yang diniatkan pada wakaf.',
    },
    {
        title: '3. Perlindungan Privasi pada Daftar Donatur & URL Publik',
        body: 'Pada halaman detail program maupun halaman status transaksi, nomor WhatsApp dan alamat email wakif tidak pernah dimuat di dalam respons publik. Apabila wakif mencentang pilihan Sembunyikan nama sebagai Hamba Allah, maka tampilan publik hanya menampilkan Hamba Allah.',
    },
    {
        title: '4. Verifikasi Ganda pada Pencarian Bukti Donasi',
        body: 'Fitur Cek Donasi mewajibkan pencocokan dua parameter sekaligus (Nomor Referensi Invoice dan Nomor WhatsApp terdaftar). Apabila kombinasi tidak cocok, sistem menampilkan pesan penolakan netral tanpa mengungkapkan apakah nomor invoice tersebut terdaftar.',
    },
    {
        title: '5. Hak Subjek Data Wakif',
        body: 'Wakif berhak meminta pembaruan data nama pada Sertifikat Apresiasi Wakaf, meminta salinan riwayat transaksi, atau mengajukan penghapusan data kontak opsional melalui sekretariat Badan Wakaf Al-Fikri pada halaman Kontak Kami.',
    },
] as const;

export default function PrivacyPage({
    foundation = FOUNDATION_IDENTITY,
}: PrivacyPageProps) {
    return (
        <>
            <Head title="Kebijakan Privasi & Pelindungan Data (UU PDP)" />

            <PageHeaderBanner
                title="Kebijakan Privasi & Pelindungan Data Wakif"
                description={`Standar pengelolaan dan keamanan data pribadi donatur pada layanan digital ${foundation.waqafBodyName} (${foundation.name}).`}
                maxWidthClassName="max-w-4xl"
            />

            <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="mt-8 space-y-4">
                    {PRIVACY_SECTIONS.map((section, idx) => (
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
                        Lihat juga ketentuan akad dan layanan pembayaran:
                    </span>
                    <Link
                        href="/syarat-ketentuan"
                        className="font-semibold text-[var(--waqaf-accent)] hover:underline"
                    >
                        Buka Syarat dan Ketentuan →
                    </Link>
                </div>
            </div>
        </>
    );
}

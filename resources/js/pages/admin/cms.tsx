import { Head, usePage } from '@inertiajs/react';
import {
    HelpCircleIcon,
    ImageIcon,
    PencilIcon,
    PlusCircleIcon,
    Trash2Icon,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { SearchableSelect } from '@/components/ui/searchable-select';
import type { SharedAdminAuthProps } from '@/layouts/admin-layout';
import {
    appendAuditLog,
    getAdminBanners,
    getAdminFaqs,
    saveAdminBanners,
    saveAdminFaqs,
} from '@/lib/admin-storage';
import { cn } from '@/lib/utils';
import type { BannerItem, FaqItem } from '@/types/waqaf';

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

async function sendAdminJson<T>(
    url: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    payload?: Record<string, unknown>,
): Promise<T | null> {
    try {
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': getXsrfToken(),
            },
            body: payload ? JSON.stringify(payload) : undefined,
        });
        if (!response.ok) {
            return null;
        }
        return (await response.json()) as T;
    } catch {
        return null;
    }
}

export default function AdminCmsPage() {
    const page = usePage<SharedAdminAuthProps>();
    const user = page.props.auth?.user;
    const isReadOnly = Boolean(page.props.auth?.is_read_only);

    const [activeSection, setActiveSection] = useState<'banners' | 'faqs'>(
        'banners',
    );

    // Banners State
    const [banners, setBanners] = useState<BannerItem[]>(
        () =>
            (page.props.banners as BannerItem[] | undefined) ??
            getAdminBanners(),
    );
    const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
    const [bannerAlt, setBannerAlt] = useState('');
    const [bannerLink, setBannerLink] = useState(
        '/program/pembangunan-masjid-green-school',
    );
    const [bannerImage, setBannerImage] = useState(
        '/assets/banners/banner-wakaf-sarana.svg',
    );

    // FAQs State
    const [faqs, setFaqs] = useState<FaqItem[]>(
        () => (page.props.faqs as FaqItem[] | undefined) ?? getAdminFaqs(),
    );
    const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
    const [faqCategory, setFaqCategory] =
        useState<FaqItem['category']>('wakaf-infaq');
    const [faqQuestion, setFaqQuestion] = useState('');
    const [faqAnswer, setFaqAnswer] = useState('');

    // Banner Handlers
    const handleSaveBanner = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        if (bannerAlt.trim().length < 5) {
            toast.error('Keterangan alt/judul banner wajib diisi.');
            return;
        }
        const payload = {
            imageUrl: bannerImage,
            imageAlt: bannerAlt.trim(),
            linkUrl: bannerLink.trim() || '/program',
        };
        if (editingBannerId) {
            const targetId = editingBannerId;
            const next = banners.map((b) =>
                b.id === targetId
                    ? {
                          ...b,
                          ...payload,
                      }
                    : b,
            );
            setBanners(saveAdminBanners(next));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Konten & Publikasi',
                action: `Memperbarui slide banner "${bannerAlt.trim()}".`,
            });
            void sendAdminJson<{ banners?: BannerItem[] }>(
                `/admin/cms/banners/${encodeURIComponent(targetId)}`,
                'PUT',
                payload,
            ).then((res) => {
                if (res?.banners) {
                    setBanners(saveAdminBanners(res.banners));
                }
            });
            setEditingBannerId(null);
            toast.success('Slide banner beranda berhasil diperbarui.');
        } else {
            const next = [
                ...banners,
                {
                    id: `banner-${Date.now()}`,
                    ...payload,
                },
            ];
            setBanners(saveAdminBanners(next));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Konten & Publikasi',
                action: `Menambahkan slide banner baru "${bannerAlt.trim()}".`,
            });
            void sendAdminJson<{ banners?: BannerItem[] }>(
                '/admin/cms/banners',
                'POST',
                payload,
            ).then((res) => {
                if (res?.banners) {
                    setBanners(saveAdminBanners(res.banners));
                }
            });
            toast.success('Slide banner baru ditambahkan.');
        }
        setBannerAlt('');
    };

    const handleDeleteBanner = (id: string) => {
        if (isReadOnly) {
            return;
        }
        if (banners.length <= 1) {
            toast.error('Minimal 1 banner utama wajib tetap aktif di beranda.');
            return;
        }
        const next = banners.filter((item) => item.id !== id);
        setBanners(saveAdminBanners(next));
        void sendAdminJson<{ banners?: BannerItem[] }>(
            `/admin/cms/banners/${encodeURIComponent(id)}`,
            'DELETE',
        ).then((res) => {
            if (res?.banners) {
                setBanners(saveAdminBanners(res.banners));
            }
        });
        toast.success('Slide banner dihapus dari daftar.');
    };

    // FAQ Handlers
    const handleSaveFaq = (e: FormEvent) => {
        e.preventDefault();
        if (isReadOnly) {
            return;
        }
        if (faqQuestion.trim().length < 8 || faqAnswer.trim().length < 10) {
            toast.error('Pertanyaan dan jawaban FAQ wajib diisi lengkap.');
            return;
        }
        const payload = {
            category: faqCategory,
            question: faqQuestion.trim(),
            answer: faqAnswer.trim(),
        };
        if (editingFaqId) {
            const targetId = editingFaqId;
            const next = faqs.map((f) =>
                f.id === targetId
                    ? {
                          ...f,
                          ...payload,
                      }
                    : f,
            );
            setFaqs(saveAdminFaqs(next));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Konten & Publikasi',
                action: `Memperbarui pertanyaan FAQ "${faqQuestion.trim()}".`,
            });
            void sendAdminJson<{ faqs?: FaqItem[] }>(
                `/admin/cms/faqs/${encodeURIComponent(targetId)}`,
                'PUT',
                payload,
            ).then((res) => {
                if (res?.faqs) {
                    setFaqs(saveAdminFaqs(res.faqs));
                }
            });
            setEditingFaqId(null);
            toast.success('Pertanyaan FAQ berhasil diperbarui.');
        } else {
            const next = [
                {
                    id: `faq-${Date.now()}`,
                    ...payload,
                },
                ...faqs,
            ];
            setFaqs(saveAdminFaqs(next));
            appendAuditLog({
                actor: user?.name,
                role: user?.role_label,
                module: 'Konten & Publikasi',
                action: `Menambahkan pertanyaan FAQ baru "${faqQuestion.trim()}".`,
            });
            void sendAdminJson<{ faqs?: FaqItem[] }>(
                '/admin/cms/faqs',
                'POST',
                payload,
            ).then((res) => {
                if (res?.faqs) {
                    setFaqs(saveAdminFaqs(res.faqs));
                }
            });
            toast.success('Pertanyaan FAQ baru berhasil ditambahkan.');
        }
        setFaqQuestion('');
        setFaqAnswer('');
    };

    const handleDeleteFaq = (id: string) => {
        if (isReadOnly) {
            return;
        }
        const next = faqs.filter((item) => item.id !== id);
        setFaqs(saveAdminFaqs(next));
        void sendAdminJson<{ faqs?: FaqItem[] }>(
            `/admin/cms/faqs/${encodeURIComponent(id)}`,
            'DELETE',
        ).then((res) => {
            if (res?.faqs) {
                setFaqs(saveAdminFaqs(res.faqs));
            }
        });
        toast.success('Item FAQ dihapus.');
    };

    return (
        <>
            <Head title="Konten Beranda & FAQ - Admin Al-Fikri" />

            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#10325E] sm:text-3xl">
                        Manajemen Banner Beranda & Tanya Jawab (FAQ)
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Kelola slide hero beranda dan daftar tanya jawab resmi
                        dengan fitur tambah, edit, dan hapus.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Pilih bagian CMS"
                    className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'banners'}
                        onClick={() => setActiveSection('banners')}
                        className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                            activeSection === 'banners'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        <ImageIcon className="size-3.5" />
                        <span>Banner Beranda ({banners.length})</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'faqs'}
                        onClick={() => setActiveSection('faqs')}
                        className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                            activeSection === 'faqs'
                                ? 'bg-[#286119] text-white'
                                : 'text-slate-600 hover:bg-[#F2F9EC] hover:text-[#286119]',
                        )}
                    >
                        <HelpCircleIcon className="size-3.5" />
                        <span>Tanya Jawab FAQ ({faqs.length})</span>
                    </button>
                </div>
            </div>

            {/* SECTION 1: BANNERS */}
            {activeSection === 'banners' && (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        {banners.map((banner, index) => (
                            <article
                                key={banner.id}
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85"
                            >
                                <img
                                    src={banner.imageUrl}
                                    alt={banner.imageAlt}
                                    className="aspect-[8/3] w-full rounded-xl border border-slate-100 object-cover"
                                />
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <span className="text-xs font-bold text-[#286119]">
                                            Slide #{index + 1}
                                        </span>
                                        <h2 className="font-display text-sm font-bold text-[#10325E] group-hover:text-[#286119]">
                                            {banner.imageAlt}
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Tujuan klik:{' '}
                                            {banner.linkUrl ?? 'Tidak ada'}
                                        </p>
                                    </div>
                                    {!isReadOnly && (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingBannerId(
                                                        banner.id,
                                                    );
                                                    setBannerAlt(
                                                        banner.imageAlt,
                                                    );
                                                    setBannerImage(
                                                        banner.imageUrl,
                                                    );
                                                    setBannerLink(
                                                        banner.linkUrl ??
                                                            '/program',
                                                    );
                                                }}
                                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] hover:border-[#286119] hover:text-[#286119]"
                                            >
                                                <PencilIcon className="size-3.5" />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteBanner(
                                                        banner.id,
                                                    )
                                                }
                                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                            >
                                                <Trash2Icon className="size-3.5" />
                                                <span>Hapus</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {!isReadOnly && (
                        <form
                            onSubmit={handleSaveBanner}
                            className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
                        >
                            <h2 className="font-display text-base font-bold text-[#10325E]">
                                {editingBannerId
                                    ? 'Edit Slide Banner Beranda'
                                    : 'Tambah Slide Banner Baru'}
                            </h2>
                            <div>
                                <label
                                    htmlFor="bnr-asset"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Pilih Desain Gambar Banner
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={bannerImage}
                                        onChange={(val) => setBannerImage(val)}
                                        options={[
                                            {
                                                value: '/assets/banners/banner-wakaf-sarana.svg',
                                                label: 'Banner Wakaf Sarana Green School',
                                                description:
                                                    'Pembangunan ruang kelas & masjid',
                                            },
                                            {
                                                value: '/assets/banners/banner-wakaf-mushaf.svg',
                                                label: 'Banner Wakaf Mushaf Al-Quran',
                                                description:
                                                    'Pengadaan mushaf santri tahfidz',
                                            },
                                            {
                                                value: '/assets/banners/banner-infaq-beasiswa.svg',
                                                label: 'Banner Infaq Beasiswa Yatim',
                                                description:
                                                    'Beasiswa pendidikan santri dhuafa',
                                            },
                                        ]}
                                        placeholder="Pilih desain banner..."
                                        searchPlaceholder="Cari desain..."
                                        aria-label="Pilih gambar banner"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="bnr-alt"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Judul / Keterangan Aksesibilitas (Alt)
                                </label>
                                <input
                                    id="bnr-alt"
                                    type="text"
                                    required
                                    value={bannerAlt}
                                    onChange={(e) =>
                                        setBannerAlt(e.target.value)
                                    }
                                    placeholder="Contoh: Banner Wakaf Pembangunan Ruang Kelas"
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="bnr-link"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Tautan Tujuan Saat Diklik
                                </label>
                                <input
                                    id="bnr-link"
                                    type="text"
                                    value={bannerLink}
                                    onChange={(e) =>
                                        setBannerLink(e.target.value)
                                    }
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-[#10325E]"
                                />
                            </div>
                            <div className="flex gap-2">
                                {editingBannerId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingBannerId(null);
                                            setBannerAlt('');
                                        }}
                                        className="h-10 flex-1 cursor-pointer rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                                    >
                                        Batal
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                >
                                    <PlusCircleIcon className="size-4" />
                                    <span>
                                        {editingBannerId
                                            ? 'Simpan Perubahan'
                                            : 'Tambahkan Slide'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {/* SECTION 2: FAQS */}
            {activeSection === 'faqs' && (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-7">
                        {faqs.map((faq) => (
                            <article
                                key={faq.id}
                                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded bg-[#F2F9EC] px-2 py-0.5 text-xs font-bold text-[#286119] group-hover:bg-white">
                                        {faq.category}
                                    </span>
                                    {!isReadOnly && (
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingFaqId(faq.id);
                                                    setFaqCategory(
                                                        faq.category,
                                                    );
                                                    setFaqQuestion(
                                                        faq.question,
                                                    );
                                                    setFaqAnswer(faq.answer);
                                                }}
                                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#10325E] hover:border-[#286119] hover:text-[#286119]"
                                            >
                                                <PencilIcon className="size-3" />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteFaq(faq.id)
                                                }
                                                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700"
                                            >
                                                <Trash2Icon className="size-3" />
                                                <span>Hapus</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <h2 className="font-display mt-2 text-sm font-bold text-[#10325E] group-hover:text-[#286119] sm:text-base">
                                    {faq.question}
                                </h2>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    {faq.answer}
                                </p>
                            </article>
                        ))}
                    </div>

                    {!isReadOnly && (
                        <form
                            onSubmit={handleSaveFaq}
                            className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
                        >
                            <h2 className="font-display text-base font-bold text-[#10325E]">
                                {editingFaqId
                                    ? 'Edit Pertanyaan FAQ'
                                    : 'Tambah Pertanyaan FAQ Baru'}
                            </h2>
                            <div>
                                <label
                                    htmlFor="faq-cat"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Topik Kategori
                                </label>
                                <div className="mt-1">
                                    <SearchableSelect
                                        value={faqCategory}
                                        onChange={(val) =>
                                            setFaqCategory(
                                                val as FaqItem['category'],
                                            )
                                        }
                                        options={[
                                            {
                                                value: 'wakaf-infaq',
                                                label: 'Akad Wakaf & Infaq',
                                            },
                                            {
                                                value: 'pembayaran',
                                                label: 'Pembayaran & Verifikasi',
                                            },
                                            {
                                                value: 'privasi-bukti',
                                                label: 'Privasi & Sertifikat',
                                            },
                                        ]}
                                        placeholder="Pilih kategori..."
                                        searchPlaceholder="Cari kategori FAQ..."
                                        aria-label="Kategori FAQ"
                                    />
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="faq-q"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Pertanyaan
                                </label>
                                <input
                                    id="faq-q"
                                    type="text"
                                    required
                                    value={faqQuestion}
                                    onChange={(e) =>
                                        setFaqQuestion(e.target.value)
                                    }
                                    placeholder="Tuliskan pertanyaan wakif..."
                                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#10325E]"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="faq-a"
                                    className="block text-xs font-semibold text-[#10325E]"
                                >
                                    Jawaban Lengkap
                                </label>
                                <textarea
                                    id="faq-a"
                                    rows={3}
                                    required
                                    value={faqAnswer}
                                    onChange={(e) =>
                                        setFaqAnswer(e.target.value)
                                    }
                                    placeholder="Tuliskan penjelasan resmi..."
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-[#10325E]"
                                />
                            </div>
                            <div className="flex gap-2">
                                {editingFaqId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingFaqId(null);
                                            setFaqQuestion('');
                                            setFaqAnswer('');
                                        }}
                                        className="h-10 flex-1 cursor-pointer rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                                    >
                                        Batal
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#286119] px-4 text-xs font-bold text-white transition hover:bg-[#1F4D13]"
                                >
                                    <PlusCircleIcon className="size-4" />
                                    <span>
                                        {editingFaqId
                                            ? 'Simpan Perubahan'
                                            : 'Simpan Pertanyaan FAQ'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </>
    );
}

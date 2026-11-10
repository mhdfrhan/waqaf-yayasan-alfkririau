<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Banner;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Faq;
use App\Models\OfficialBankAccount;
use App\Models\Program;
use App\Models\ProgramCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class WaqafPresenter
{
    public function __construct(
        protected WaqafLedgerService $ledgerService,
    ) {}

    /**
     * @return array<int, array<string, mixed>>
     */
    public function categories(): array
    {
        return ProgramCategory::query()
            ->orderBy('sort_order')
            ->get()
            ->map(fn (ProgramCategory $cat): array => [
                'id' => $cat->code,
                'slug' => $cat->slug,
                'name' => $cat->name,
                'shortLabel' => $cat->short_label,
                'description' => $cat->description,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public function programSummary(Program $program): array
    {
        $category = $program->relationLoaded('category') ? $program->category : $program->category()->first();
        $packages = $program->relationLoaded('packages') ? $program->packages : $program->packages()->get();

        return [
            'id' => $program->code,
            'slug' => $program->slug,
            'title' => $program->title,
            'categorySlug' => $category?->slug ?? 'infrastruktur-green-school',
            'categoryName' => $category?->name ?? 'Infrastruktur & Green School',
            'akadType' => $program->akad_type,
            'beneficiaryUnit' => $program->beneficiary_unit,
            'summary' => $program->summary,
            'imageUrl' => $program->image_url,
            'imageAlt' => $program->image_alt,
            'targetAmount' => $program->target_amount,
            'collectedAmount' => $program->collected_amount,
            'donorCount' => $program->donor_count,
            'daysRemaining' => $program->days_remaining,
            'isUrgent' => $program->is_urgent,
            'minAmount' => $program->min_amount,
            'allowCustomAmount' => $program->allow_custom_amount,
            'status' => $program->status,
            'packages' => $packages->map(fn ($pkg): array => [
                'id' => $pkg->code,
                'label' => $pkg->label,
                'amount' => $pkg->amount,
                'unitLabel' => $pkg->unit_label,
                'description' => $pkg->description,
            ])->values()->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function programDetail(Program $program): array
    {
        $program->loadMissing(['category', 'packages', 'updates']);

        $recentDonors = Donation::query()
            ->where('program_id', $program->id)
            ->where('status', 'paid')
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(fn (Donation $don): array => [
                'id' => 'dnr-'.$don->id,
                'displayName' => $don->donorDisplayName(),
                'amount' => $don->base_amount,
                'createdAtHuman' => $don->created_at?->diffForHumans() ?? 'Baru saja',
                'prayer' => $don->prayer,
            ])
            ->values()
            ->all();

        return [
            ...$this->programSummary($program),
            'storyParagraphs' => $program->story_paragraphs ?? [$program->summary],
            'usageBreakdown' => $program->usage_breakdown ?? [
                [
                    'label' => 'Realisasi Utama Program',
                    'percentage' => 100,
                    'amount' => $program->target_amount,
                ],
            ],
            'updates' => $program->updates->map(fn ($upd): array => [
                'id' => $upd->code,
                'publishedAt' => $upd->published_at_label,
                'title' => $upd->title,
                'summary' => $upd->summary,
            ])->values()->all(),
            'recentDonors' => $recentDonors,
            'legalNote' => $program->legal_note ?? 'Dikelola oleh Badan Wakaf Al-Fikri di bawah Yayasan Wakaf Islam Al-Fikri Riau.',
        ];
    }

    /**
     * Privacy-safe PublicDonationReceipt transformation (UU PDP compliant: never exposes phone, email, or IP).
     *
     * @return array<string, mixed>
     */
    public function donationReceipt(Donation $donation): array
    {
        $rawSeed = $donation->invoice_no.'|'.$donation->total_amount.'|'.($donation->paid_at ?? $donation->created_at).'|'.config('app.key');
        $sha = strtoupper(hash('sha256', $rawSeed));
        $securitySeal = 'AF-SEC-'.substr($sha, 0, 4).'-'.substr($sha, 4, 4).'-'.substr($sha, 8, 4);
        $verificationUrl = url('/donasi/'.$donation->public_code);

        return [
            'publicCode' => $donation->public_code,
            'invoiceNo' => $donation->invoice_no,
            'programSlug' => $donation->program_slug,
            'programTitle' => $donation->program_title,
            'akadType' => $donation->akad_type,
            'donorDisplayName' => $donation->donorDisplayName(),
            'onBehalfOf' => $donation->on_behalf_of ?: null,
            'prayer' => $donation->prayer ?: null,
            'baseAmount' => $donation->base_amount,
            'feeAmount' => $donation->fee_amount,
            'totalAmount' => $donation->total_amount,
            'feeCoveredByDonor' => $donation->fee_covered_by_donor,
            'paymentChannelCode' => $donation->payment_channel_code,
            'paymentCode' => $donation->payment_code,
            'status' => $donation->status,
            'createdAtIso' => ($donation->created_at ?? now())->toIso8601String(),
            'expiresAtIso' => ($donation->expires_at ?? now()->addMinutes(15))->toIso8601String(),
            'paidAtIso' => $donation->paid_at?->toIso8601String(),
            'certificateCode' => $donation->certificate_code,
            'snapToken' => $donation->snap_token,
            'snapRedirectUrl' => $donation->snap_redirect_url,
            'qrImageUrl' => $donation->qr_image_url ?: null,
            'securitySeal' => $securitySeal,
            'verificationUrl' => $verificationUrl,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function disbursementRecord(Disbursement $disbursement): array
    {
        $disbursement->loadMissing('proofs');

        return [
            'id' => $disbursement->code,
            'dateLabel' => $disbursement->date_label,
            'programTitle' => $disbursement->program_title,
            'beneficiaryUnit' => $disbursement->beneficiary_unit,
            'akadType' => $disbursement->akad_type,
            'amount' => $disbursement->amount,
            'usageNote' => $disbursement->usage_note,
            'documentCode' => $disbursement->document_code,
            'proofImages' => $disbursement->proofs->map(fn ($p): array => [
                'id' => $p->code,
                'url' => $p->url,
                'caption' => $p->caption,
            ])->values()->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function transparencyLedger(): array
    {
        $balances = $this->ledgerService->getFundBalances();
        $activeProgramsCount = Program::query()->where('status', 'active')->count();
        $disbursements = Disbursement::query()
            ->with('proofs')
            ->latest('id')
            ->get()
            ->map(fn (Disbursement $d): array => $this->disbursementRecord($d))
            ->values()
            ->all();

        return [
            'isMockDataset' => false,
            'reportingPeriodLabel' => 'Rekapitulasi Buku Besar Real-Time Database Yayasan Al-Fikri Riau',
            'totalCollected' => $balances['totalCollected'],
            'totalDisbursed' => $balances['totalDisbursed'],
            'managedBalance' => $balances['managedBalance'],
            'totalWakifCount' => $balances['totalPaidTransactions'],
            'activeProgramsCount' => $activeProgramsCount,
            'fundsComparison' => [
                [
                    'fundType' => 'wakaf',
                    'label' => 'Pos Dana Wakaf (Sarana Pendidikan & Wakaf Produktif)',
                    'principleNote' => 'Pokok dana dijaga 100% untuk perwujudan aset tetap (ruang kelas, masjid, mushaf, laboratorium, dan gerai produktif).',
                    'collectedAmount' => $balances['wakafCollected'],
                    'disbursedAmount' => $balances['wakafDisbursed'],
                    'managedBalance' => $balances['wakafBalance'],
                ],
                [
                    'fundType' => 'infaq',
                    'label' => 'Pos Dana Infaq (Beasiswa Yatim/Dhuafa & Operasional Dakwah)',
                    'principleNote' => 'Disalurkan langsung secara berkala melalui UPZ Al-Fikri untuk subsidi biaya pendidikan siswa prasejahtera, buku ajar, dan kegiatan dakwah.',
                    'collectedAmount' => $balances['infaqCollected'],
                    'disbursedAmount' => $balances['infaqDisbursed'],
                    'managedBalance' => $balances['infaqBalance'],
                ],
            ],
            'disbursements' => $disbursements,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function banners(): array
    {
        return Banner::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Banner $b): array => [
                'id' => $b->code,
                'imageUrl' => $b->image_url,
                'imageAlt' => $b->image_alt,
                'linkUrl' => $b->link_url,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function faqs(): array
    {
        return Faq::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Faq $f): array => [
                'id' => $f->code,
                'category' => $f->category,
                'question' => $f->question,
                'answer' => $f->answer,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function officialBanks(): array
    {
        return OfficialBankAccount::query()
            ->orderBy('id')
            ->get()
            ->map(fn (OfficialBankAccount $b): array => [
                'id' => $b->code,
                'bankName' => $b->bank_name,
                'accountNumber' => $b->account_number,
                'accountHolder' => $b->account_holder,
                'fundDesignation' => $b->fund_designation,
                'isActive' => $b->is_active,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function auditLogs(): array
    {
        return AuditLog::query()
            ->latest('id')
            ->limit(250)
            ->get()
            ->map(fn (AuditLog $l): array => [
                'id' => $l->code,
                'timestamp' => $l->timestamp_label,
                'actor' => $l->actor,
                'role' => $l->role,
                'module' => $l->module,
                'action' => $l->action,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function adminUsers(): array
    {
        return User::query()
            ->orderBy('id')
            ->get()
            ->map(fn (User $u): array => [
                'id' => 'usr-'.$u->id,
                'dbId' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone ?? '08117501100',
                'role' => $u->resolvedRole()->value,
                'roleLabel' => $u->resolvedRole()->label(),
                'status' => $u->is_active ? 'Aktif' : 'Nonaktif',
            ])
            ->values()
            ->all();
    }

    /**
     * Get natural-looking recent donors ticker for home page.
     * Prioritizes real paid donations from MySQL. If fewer than $targetCount exist,
     * fills the remainder dynamically using active programs and realistic package amounts from the database.
     *
     * @return array<int, array{name: string, detail: string}>
     */
    public function recentTickerDonors(int $targetCount = 10): array
    {
        $realDonations = Donation::query()
            ->where('status', 'paid')
            ->latest('paid_at')
            ->latest('id')
            ->limit($targetCount)
            ->get();

        $items = [];
        foreach ($realDonations as $d) {
            $shortTitle = mb_substr($d->program_title, 0, 32);
            $items[] = [
                'name' => $d->donorDisplayName(),
                'detail' => 'Rp '.number_format($d->base_amount, 0, ',', '.').' · '.$shortTitle,
            ];
        }

        if (count($items) >= $targetCount) {
            return $items;
        }

        /** @var Collection<int, Program> $programs */
        $programs = Program::with('packages')->where('status', 'active')->get();
        if ($programs->isEmpty()) {
            return $items;
        }

        $naturalNames = [
            'H. Ahmad Fauzi',
            'Hj. Siti Rahmah',
            'Hamba Allah',
            'dr. Farida Hanum',
            'Ir. Hendra Pratama',
            'Ibu Nurhayati',
            'Keluarga Alumni SDIT',
            'Hamba Allah',
            'Bpk. Syamsul Bahri',
            'Ibu Sri Wahyuni',
            'dr. H. Hendra Wijaya',
            'Hamba Allah',
        ];

        $progCount = $programs->count();
        $nameIndex = 0;

        while (count($items) < $targetCount) {
            /** @var Program $program */
            $program = $programs[$nameIndex % $progCount];
            $name = $naturalNames[$nameIndex % count($naturalNames)];

            $package = $program->packages->first();
            $amount = $package ? $package->amount : max(25000, $program->min_amount);
            $packageLabel = $package ? $package->label : $program->title;
            $shortLabel = mb_substr($packageLabel, 0, 32);

            $items[] = [
                'name' => $name,
                'detail' => 'Rp '.number_format($amount, 0, ',', '.').' · '.$shortLabel,
            ];

            $nameIndex++;
        }

        return $items;
    }
}

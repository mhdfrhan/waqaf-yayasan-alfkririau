<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Faq;
use App\Models\FoundationSetting;
use App\Models\OfficialBankAccount;
use App\Models\Program;
use App\Models\ProgramCategory;
use App\Models\ProgramUpdate;
use App\Models\User;
use App\Services\WaqafLedgerService;
use App\Services\WaqafPresenter;
use App\Support\InputSanitizer;
use Database\Seeders\WaqafDomainSeeder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminPanelController extends Controller
{
    public function __construct(
        protected WaqafLedgerService $ledgerService,
        protected WaqafPresenter $presenter,
    ) {}

    public function dashboard(): Response
    {
        return Inertia::render('admin/dashboard', [
            'programs' => Program::with(['category', 'packages', 'updates'])
                ->orderByDesc('is_urgent')
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programDetail($p))
                ->all(),
            'disbursements' => Disbursement::with('proofs')
                ->latest('id')
                ->get()
                ->map(fn (Disbursement $d): array => $this->presenter->disbursementRecord($d))
                ->all(),
            'receipts' => Donation::latest('id')
                ->limit(200)
                ->get()
                ->map(fn (Donation $d): array => $this->presenter->donationReceipt($d))
                ->all(),
            'ledger' => $this->presenter->transparencyLedger(),
        ]);
    }

    public function programs(): Response
    {
        return Inertia::render('admin/programs', [
            'programs' => Program::with(['category', 'packages', 'updates'])
                ->orderByDesc('is_urgent')
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programDetail($p))
                ->all(),
            'categories' => $this->presenter->categories(),
        ]);
    }

    public function donations(): Response
    {
        return Inertia::render('admin/donations', [
            'programs' => Program::with(['category', 'packages', 'updates'])
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programDetail($p))
                ->all(),
            'receipts' => Donation::latest('id')
                ->limit(200)
                ->get()
                ->map(fn (Donation $d): array => $this->presenter->donationReceipt($d))
                ->all(),
        ]);
    }

    public function distributions(): Response
    {
        return Inertia::render('admin/distributions', [
            'programs' => Program::with(['category', 'packages', 'updates'])
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programDetail($p))
                ->all(),
            'disbursements' => Disbursement::with('proofs')
                ->latest('id')
                ->get()
                ->map(fn (Disbursement $d): array => $this->presenter->disbursementRecord($d))
                ->all(),
            'ledger' => $this->presenter->transparencyLedger(),
        ]);
    }

    public function cms(): Response
    {
        return Inertia::render('admin/cms', [
            'banners' => $this->presenter->banners(),
            'faqs' => $this->presenter->faqs(),
        ]);
    }

    public function users(): Response
    {
        return Inertia::render('admin/users', [
            'users' => $this->presenter->adminUsers(),
            'logs' => $this->presenter->auditLogs(),
        ]);
    }

    public function settings(): Response
    {
        $setting = FoundationSetting::where('key', 'general')->first();

        return Inertia::render('admin/settings', [
            'settings' => $setting?->value,
            'banks' => $this->presenter->officialBanks(),
        ]);
    }

    // =========================================================================
    // PROGRAMS & PACKAGES & NEWS UPDATES CRUD
    // =========================================================================

    public function storeProgram(Request $request): JsonResponse
    {
        $title = InputSanitizer::cleanText((string) $request->input('title', ''), 200);
        if (mb_strlen($title) < 3) {
            return response()->json(['message' => 'Judul program minimal 3 karakter.'], 422);
        }

        $categorySlug = InputSanitizer::cleanText(
            (string) ($request->input('categorySlug') ?? $request->input('category_slug') ?? 'infrastruktur-green-school'),
            80,
        );
        $category = ProgramCategory::query()->where('slug', $categorySlug)->first()
            ?? ProgramCategory::query()->first();

        $akadType = in_array($request->input('akadType') ?? $request->input('akad_type'), ['wakaf', 'infaq'], true)
            ? (string) ($request->input('akadType') ?? $request->input('akad_type'))
            : 'wakaf';

        $beneficiaryUnit = InputSanitizer::cleanText(
            (string) ($request->input('beneficiaryUnit') ?? $request->input('beneficiary_unit') ?? 'Kampus Terpadu Islamic Green School Al-Fikri'),
            200,
        );
        $summary = InputSanitizer::cleanText(
            (string) ($request->input('summary') ?: "Program penghimpunan {$akadType} untuk {$beneficiaryUnit}."),
            1000,
        );

        $rawTarget = $request->input('targetAmount') ?? $request->input('target_amount');
        $targetAmount = is_numeric($rawTarget) && (int) $rawTarget > 0 ? (int) $rawTarget : null;
        $collectedAmount = max(0, (int) ($request->input('collectedAmount') ?? $request->input('collected_amount') ?? 0));
        $rawDays = $request->input('daysRemaining') ?? $request->input('days_remaining');
        $daysRemaining = is_numeric($rawDays) && (int) $rawDays > 0 ? (int) $rawDays : null;

        $status = in_array($request->input('status'), ['active', 'completed', 'ended'], true)
            ? (string) $request->input('status')
            : 'active';
        $isUrgent = (bool) ($request->input('isUrgent') ?? $request->input('is_urgent') ?? false);

        $defaultImage = WaqafDomainSeeder::architecturalSvgDataUri(
            mb_substr($title, 0, 32),
            mb_substr($beneficiaryUnit, 0, 38),
        );
        $imageUrl = InputSanitizer::cleanUrl(
            (string) ($request->input('imageUrl') ?? $request->input('image_url') ?? ''),
            $defaultImage,
        );
        $imageAlt = InputSanitizer::cleanText(
            (string) ($request->input('imageAlt') ?? $request->input('image_alt') ?? $title),
            200,
        );

        $baseSlug = Str::slug($title) ?: 'program-wakaf';
        $slug = $baseSlug;
        if (Program::query()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.strtolower(Str::random(4));
        }

        $code = 'prg-'.now()->format('His').'-'.strtolower(Str::random(4));

        $program = DB::transaction(function () use (
            $category,
            $code,
            $slug,
            $title,
            $akadType,
            $beneficiaryUnit,
            $summary,
            $imageUrl,
            $imageAlt,
            $targetAmount,
            $collectedAmount,
            $daysRemaining,
            $isUrgent,
            $status,
            $request
        ): Program {
            $program = Program::query()->create([
                'category_id' => $category?->id,
                'code' => $code,
                'slug' => $slug,
                'title' => $title,
                'akad_type' => $akadType,
                'beneficiary_unit' => $beneficiaryUnit,
                'summary' => $summary,
                'story_paragraphs' => [$summary],
                'usage_breakdown' => [
                    [
                        'label' => 'Realisasi Utama Program',
                        'percentage' => 100,
                        'amount' => $targetAmount,
                    ],
                ],
                'image_url' => $imageUrl,
                'image_alt' => $imageAlt,
                'target_amount' => $targetAmount,
                'collected_amount' => $collectedAmount,
                'donor_count' => 0,
                'days_remaining' => $daysRemaining,
                'is_urgent' => $isUrgent,
                'min_amount' => 25_000,
                'allow_custom_amount' => true,
                'status' => $status,
                'legal_note' => 'Dikelola oleh Badan Wakaf Al-Fikri di bawah Yayasan Wakaf Islam Al-Fikri Riau.',
            ]);

            $packages = $request->input('packages');
            if (is_array($packages)) {
                foreach (array_values($packages) as $idx => $pkg) {
                    if (! is_array($pkg)) {
                        continue;
                    }
                    $label = InputSanitizer::cleanText((string) ($pkg['label'] ?? 'Paket Wakaf'), 140);
                    $amount = max(10_000, (int) ($pkg['amount'] ?? 100_000));
                    $unitLabel = InputSanitizer::cleanText((string) ($pkg['unitLabel'] ?? $pkg['unit_label'] ?? 'paket'), 60);
                    $description = isset($pkg['description'])
                        ? InputSanitizer::cleanText((string) $pkg['description'], 300)
                        : null;

                    $program->packages()->create([
                        'code' => 'pkg-'.$program->id.'-'.($idx + 1).'-'.strtolower(Str::random(3)),
                        'label' => $label !== '' ? $label : 'Paket Wakaf',
                        'amount' => $amount,
                        'unit_label' => $unitLabel !== '' ? $unitLabel : 'paket',
                        'description' => $description ?: null,
                        'sort_order' => $idx + 1,
                        'is_active' => true,
                    ]);
                }
            }

            return $program;
        });

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Menerbitkan program baru "%s".', $program->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($program->fresh(['category', 'packages', 'updates']) ?? $program),
        ], 201);
    }

    public function updateProgram(Request $request, string $code): JsonResponse
    {
        $program = $this->findProgram($code);

        $title = InputSanitizer::cleanText((string) ($request->input('title') ?? $program->title), 200);
        $categorySlug = InputSanitizer::cleanText(
            (string) ($request->input('categorySlug') ?? $request->input('category_slug') ?? ''),
            80,
        );
        $category = $categorySlug !== ''
            ? ProgramCategory::query()->where('slug', $categorySlug)->first()
            : null;

        $akadType = in_array($request->input('akadType') ?? $request->input('akad_type'), ['wakaf', 'infaq'], true)
            ? (string) ($request->input('akadType') ?? $request->input('akad_type'))
            : $program->akad_type;

        $beneficiaryUnit = InputSanitizer::cleanText(
            (string) ($request->input('beneficiaryUnit') ?? $request->input('beneficiary_unit') ?? $program->beneficiary_unit),
            200,
        );
        $summary = InputSanitizer::cleanText(
            (string) ($request->input('summary') ?? $program->summary),
            1000,
        );

        $rawTarget = $request->input('targetAmount', $request->input('target_amount', $program->target_amount));
        $targetAmount = is_numeric($rawTarget) && (int) $rawTarget > 0 ? (int) $rawTarget : null;

        $rawCollected = $request->input('collectedAmount', $request->input('collected_amount', $program->collected_amount));
        $collectedAmount = is_numeric($rawCollected) ? max(0, (int) $rawCollected) : $program->collected_amount;

        $rawDays = $request->input('daysRemaining', $request->input('days_remaining', $program->days_remaining));
        $daysRemaining = is_numeric($rawDays) && (int) $rawDays > 0 ? (int) $rawDays : null;

        $status = in_array($request->input('status'), ['active', 'completed', 'ended'], true)
            ? (string) $request->input('status')
            : $program->status;

        $isUrgent = $request->has('isUrgent') || $request->has('is_urgent')
            ? (bool) ($request->input('isUrgent') ?? $request->input('is_urgent'))
            : $program->is_urgent;

        DB::transaction(function () use (
            $program,
            $category,
            $title,
            $akadType,
            $beneficiaryUnit,
            $summary,
            $targetAmount,
            $collectedAmount,
            $daysRemaining,
            $status,
            $isUrgent,
            $request
        ): void {
            $program->update([
                'category_id' => $category ? $category->id : $program->category_id,
                'title' => $title !== '' ? $title : $program->title,
                'akad_type' => $akadType,
                'beneficiary_unit' => $beneficiaryUnit !== '' ? $beneficiaryUnit : $program->beneficiary_unit,
                'summary' => $summary !== '' ? $summary : $program->summary,
                'target_amount' => $targetAmount,
                'collected_amount' => $collectedAmount,
                'days_remaining' => $daysRemaining,
                'status' => $status,
                'is_urgent' => $isUrgent,
            ]);

            $packages = $request->input('packages');
            if (is_array($packages)) {
                $program->packages()->delete();
                foreach (array_values($packages) as $idx => $pkg) {
                    if (! is_array($pkg)) {
                        continue;
                    }
                    $label = InputSanitizer::cleanText((string) ($pkg['label'] ?? 'Paket Wakaf'), 140);
                    $amount = max(10_000, (int) ($pkg['amount'] ?? 100_000));
                    $unitLabel = InputSanitizer::cleanText((string) ($pkg['unitLabel'] ?? $pkg['unit_label'] ?? 'paket'), 60);
                    $description = isset($pkg['description'])
                        ? InputSanitizer::cleanText((string) $pkg['description'], 300)
                        : null;

                    $program->packages()->create([
                        'code' => 'pkg-'.$program->id.'-'.($idx + 1).'-'.strtolower(Str::random(3)),
                        'label' => $label !== '' ? $label : 'Paket Wakaf',
                        'amount' => $amount,
                        'unit_label' => $unitLabel !== '' ? $unitLabel : 'paket',
                        'description' => $description ?: null,
                        'sort_order' => $idx + 1,
                        'is_active' => true,
                    ]);
                }
            }
        });

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Memperbarui program "%s".', $program->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($program->fresh(['category', 'packages', 'updates']) ?? $program),
        ]);
    }

    public function duplicateProgram(Request $request, string $code): JsonResponse
    {
        $program = $this->findProgram($code);
        $program->loadMissing('packages');

        $copy = DB::transaction(function () use ($program): Program {
            $newCode = 'prg-'.now()->format('His').'-'.strtolower(Str::random(4));
            $newSlug = $program->slug.'-salinan-'.strtolower(Str::random(4));
            $newTitle = InputSanitizer::cleanText($program->title.' (Salinan)', 200);

            $copy = Program::query()->create([
                'category_id' => $program->category_id,
                'code' => $newCode,
                'slug' => $newSlug,
                'title' => $newTitle,
                'akad_type' => $program->akad_type,
                'beneficiary_unit' => $program->beneficiary_unit,
                'summary' => $program->summary,
                'story_paragraphs' => $program->story_paragraphs,
                'usage_breakdown' => $program->usage_breakdown,
                'image_url' => $program->image_url,
                'image_alt' => $newTitle,
                'target_amount' => $program->target_amount,
                'collected_amount' => 0,
                'donor_count' => 0,
                'days_remaining' => $program->days_remaining,
                'is_urgent' => false,
                'min_amount' => $program->min_amount,
                'allow_custom_amount' => $program->allow_custom_amount,
                'status' => $program->status,
                'legal_note' => $program->legal_note,
            ]);

            foreach ($program->packages as $idx => $pkg) {
                $copy->packages()->create([
                    'code' => 'pkg-'.$copy->id.'-'.($idx + 1).'-'.strtolower(Str::random(3)),
                    'label' => $pkg->label,
                    'amount' => $pkg->amount,
                    'unit_label' => $pkg->unit_label,
                    'description' => $pkg->description,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]);
            }

            return $copy;
        });

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Menduplikasi program "%s" menjadi "%s".', $program->title, $copy->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($copy->fresh(['category', 'packages', 'updates']) ?? $copy),
        ]);
    }

    public function destroyProgram(Request $request, string $code): JsonResponse
    {
        $program = $this->findProgram($code);
        $title = $program->title;
        $program->delete();

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Menghapus program "%s".', $title),
            $request->user(),
            $request->ip(),
        );

        return response()->json(['deleted' => true]);
    }

    public function storeProgramUpdate(Request $request, string $code): JsonResponse
    {
        $program = $this->findProgram($code);

        $title = InputSanitizer::cleanText((string) $request->input('title', ''), 200);
        $summary = InputSanitizer::cleanText((string) $request->input('summary', ''), 1500);
        $publishedAtLabel = InputSanitizer::cleanText(
            (string) ($request->input('publishedAt') ?? $request->input('published_at_label') ?? 'Baru saja'),
            60,
        );

        if ($title === '' || $summary === '') {
            return response()->json(['message' => 'Judul dan isi ringkasan kabar wajib diisi.'], 422);
        }

        $program->updates()->create([
            'code' => 'upd-'.now()->format('His').'-'.strtolower(Str::random(4)),
            'published_at_label' => $publishedAtLabel !== '' ? $publishedAtLabel : 'Baru saja',
            'title' => $title,
            'summary' => $summary,
        ]);

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Menambahkan kabar penyaluran "%s" pada program "%s".', $title, $program->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($program->fresh(['category', 'packages', 'updates']) ?? $program),
        ]);
    }

    public function updateProgramUpdate(Request $request, string $code, string $updateCode): JsonResponse
    {
        $program = $this->findProgram($code);

        /** @var ProgramUpdate $update */
        $update = $program->updates()
            ->where(function ($q) use ($updateCode): void {
                $q->where('code', $updateCode)->orWhere('id', $updateCode);
            })
            ->firstOrFail();

        $title = InputSanitizer::cleanText((string) ($request->input('title') ?? $update->title), 200);
        $summary = InputSanitizer::cleanText((string) ($request->input('summary') ?? $update->summary), 1500);

        $update->update([
            'title' => $title !== '' ? $title : $update->title,
            'summary' => $summary !== '' ? $summary : $update->summary,
        ]);

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Memperbarui kabar penyaluran "%s" pada program "%s".', $update->title, $program->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($program->fresh(['category', 'packages', 'updates']) ?? $program),
        ]);
    }

    public function destroyProgramUpdate(Request $request, string $code, string $updateCode): JsonResponse
    {
        $program = $this->findProgram($code);

        /** @var ProgramUpdate $update */
        $update = $program->updates()
            ->where(function ($q) use ($updateCode): void {
                $q->where('code', $updateCode)->orWhere('id', $updateCode);
            })
            ->firstOrFail();

        $title = $update->title;
        $update->delete();

        $this->ledgerService->recordAudit(
            'Program & Paket',
            sprintf('Menghapus kabar penyaluran "%s" pada program "%s".', $title, $program->title),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'program' => $this->presenter->programDetail($program->fresh(['category', 'packages', 'updates']) ?? $program),
        ]);
    }

    // =========================================================================
    // DONATIONS & VERIFICATION CRUD
    // =========================================================================

    public function storeDonation(Request $request): JsonResponse
    {
        $payload = [
            'program_slug' => $request->input('program_slug') ?? $request->input('programSlug') ?? 'pembangunan-masjid-green-school',
            'program_title' => $request->input('program_title') ?? $request->input('programTitle') ?? 'Program Wakaf Al-Fikri',
            'akad_type' => $request->input('akad_type') ?? $request->input('akadType') ?? 'wakaf',
            'donor_name' => $request->input('donor_name') ?? $request->input('donorName') ?? $request->input('donorDisplayName') ?? 'Hamba Allah',
            'phone' => $request->input('phone') ?? $request->input('donor_phone') ?? $request->input('donorPhone') ?? '081234567890',
            'on_behalf_of' => $request->input('on_behalf_of') ?? $request->input('onBehalfOf'),
            'prayer' => $request->input('prayer'),
            'base_amount' => $request->input('base_amount') ?? $request->input('baseAmount') ?? 50_000,
            'payment_channel_code' => $request->input('payment_channel_code') ?? $request->input('paymentChannelCode') ?? 'va_bsi',
            'status' => $request->input('status') ?? 'paid',
            'source' => 'offline',
            'expiry_minutes' => 1440,
        ];

        $donation = $this->ledgerService->createDonation($payload, $request->user(), $request->ip());

        $this->ledgerService->recordAudit(
            'Donasi & Verifikasi',
            sprintf(
                'Mencatat donasi offline baru %s atas nama %s sebesar Rp %s.',
                $donation->invoice_no,
                $donation->donorDisplayName(),
                number_format($donation->base_amount, 0, ',', '.'),
            ),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'receipt' => $this->presenter->donationReceipt($donation),
        ]);
    }

    public function updateDonation(Request $request, string $publicCode): JsonResponse
    {
        /** @var Donation $donation */
        $donation = Donation::query()->where('public_code', $publicCode)->firstOrFail();

        $patch = [];
        if ($request->has('program_slug') || $request->has('programSlug')) {
            $patch['program_slug'] = $request->input('program_slug') ?? $request->input('programSlug');
        }
        if ($request->has('donor_name') || $request->has('donorName') || $request->has('donorDisplayName')) {
            $patch['donor_name'] = $request->input('donor_name') ?? $request->input('donorName') ?? $request->input('donorDisplayName');
        }
        if ($request->has('on_behalf_of') || $request->has('onBehalfOf')) {
            $patch['on_behalf_of'] = $request->input('on_behalf_of') ?? $request->input('onBehalfOf');
        }
        if ($request->has('prayer')) {
            $patch['prayer'] = $request->input('prayer');
        }
        if ($request->has('base_amount') || $request->has('baseAmount')) {
            $patch['base_amount'] = $request->input('base_amount') ?? $request->input('baseAmount');
        }
        if ($request->has('akad_type') || $request->has('akadType')) {
            $patch['akad_type'] = $request->input('akad_type') ?? $request->input('akadType');
        }
        if ($request->has('payment_channel_code') || $request->has('paymentChannelCode')) {
            $patch['payment_channel_code'] = $request->input('payment_channel_code') ?? $request->input('paymentChannelCode');
        }
        if ($request->has('status')) {
            $patch['status'] = $request->input('status');
        }

        $updated = $this->ledgerService->updateDonationDetails($donation, $patch, $request->user());

        return response()->json([
            'receipt' => $this->presenter->donationReceipt($updated),
        ]);
    }

    public function updateDonationStatus(Request $request, string $publicCode): JsonResponse
    {
        /** @var Donation $donation */
        $donation = Donation::query()->where('public_code', $publicCode)->firstOrFail();

        $nextStatus = $request->string('status')->toString();
        if (! in_array($nextStatus, ['pending', 'paid', 'expired', 'failed'], true)) {
            return response()->json(['message' => 'Status donasi tidak valid.'], 422);
        }

        $updated = $this->ledgerService->updateDonationStatus($donation, $nextStatus, $request->user());

        return response()->json([
            'receipt' => $this->presenter->donationReceipt($updated),
        ]);
    }

    public function destroyDonation(Request $request, string $publicCode): JsonResponse
    {
        /** @var Donation $donation */
        $donation = Donation::query()->where('public_code', $publicCode)->firstOrFail();
        $invoiceNo = $donation->invoice_no;
        $donorName = $donation->donorDisplayName();

        DB::transaction(function () use ($donation): void {
            /** @var Donation $locked */
            $locked = Donation::query()->lockForUpdate()->findOrFail($donation->id);

            if ($locked->status === 'paid' && $locked->program_id) {
                /** @var Program|null $program */
                $program = Program::query()->lockForUpdate()->find($locked->program_id);
                if ($program) {
                    $program->decrement('collected_amount', min($program->collected_amount, $locked->base_amount));
                    $program->decrement('donor_count', min($program->donor_count, 1));
                }
            }

            $locked->delete();
        });

        $this->ledgerService->recordAudit(
            'Donasi & Verifikasi',
            sprintf('Menghapus entri transaksi %s (%s).', $invoiceNo, $donorName),
            $request->user(),
            $request->ip(),
        );

        return response()->json(['deleted' => true]);
    }

    // =========================================================================
    // DISTRIBUTIONS & LEDGER CRUD
    // =========================================================================

    public function storeDisbursement(Request $request): JsonResponse
    {
        $akadType = in_array($request->input('akadType') ?? $request->input('akad_type'), ['wakaf', 'infaq'], true)
            ? (string) ($request->input('akadType') ?? $request->input('akad_type'))
            : 'wakaf';

        $amount = (int) ($request->input('amount') ?? 0);
        $balances = $this->ledgerService->getFundBalances();
        $available = $akadType === 'infaq' ? $balances['infaqBalance'] : $balances['wakafBalance'];

        if ($amount <= 0 || $amount > $available) {
            return response()->json([
                'message' => 'Nominal penyaluran melebihi saldo pos dana tersedia.',
            ], 422);
        }

        $programSlug = InputSanitizer::cleanText(
            (string) ($request->input('programSlug') ?? $request->input('program_slug') ?? ''),
            160,
        );
        $programTitleInput = InputSanitizer::cleanText(
            (string) ($request->input('programTitle') ?? $request->input('program_title') ?? ''),
            200,
        );

        $program = $programSlug !== ''
            ? Program::query()->where('slug', $programSlug)->first()
            : ($programTitleInput !== '' ? Program::query()->where('title', $programTitleInput)->first() : null);

        $programTitle = $programTitleInput !== ''
            ? $programTitleInput
            : ($program?->title ?? 'Program Wakaf Al-Fikri');

        $beneficiaryUnit = InputSanitizer::cleanText(
            (string) ($request->input('beneficiaryUnit') ?? $request->input('beneficiary_unit') ?? $program?->beneficiary_unit ?? 'Yayasan Al-Fikri Riau'),
            200,
        );
        $dateLabel = InputSanitizer::cleanText(
            (string) ($request->input('dateLabel') ?? $request->input('date_label') ?? now()->translatedFormat('d F Y')),
            60,
        );
        $documentCode = strtoupper(InputSanitizer::cleanText(
            (string) ($request->input('documentCode') ?? $request->input('document_code') ?? 'BAST-WKF/AF/2026'),
            80,
        ));
        $usageNote = InputSanitizer::cleanText(
            (string) ($request->input('usageNote') ?? $request->input('usage_note') ?? 'Penyaluran dana program yayasan.'),
            1500,
        );

        $disbursement = DB::transaction(function () use (
            $program,
            $dateLabel,
            $programTitle,
            $beneficiaryUnit,
            $akadType,
            $amount,
            $usageNote,
            $documentCode,
            $request
        ): Disbursement {
            $disbursement = Disbursement::query()->create([
                'code' => 'dsb-'.now()->format('His').'-'.strtolower(Str::random(4)),
                'program_id' => $program?->id,
                'date_label' => $dateLabel !== '' ? $dateLabel : '14 Mei 2025',
                'program_title' => $programTitle,
                'beneficiary_unit' => $beneficiaryUnit,
                'akad_type' => $akadType,
                'amount' => $amount,
                'usage_note' => $usageNote,
                'document_code' => $documentCode,
                'is_public' => true,
            ]);

            $proofs = $request->input('proofImages') ?? $request->input('proof_images');
            if (is_array($proofs)) {
                foreach (array_values($proofs) as $idx => $p) {
                    if (! is_array($p)) {
                        continue;
                    }
                    $caption = InputSanitizer::cleanText((string) ($p['caption'] ?? 'Dokumentasi penyaluran lapangan'), 250);
                    $defaultProofUrl = WaqafDomainSeeder::proofImageDataUri(
                        mb_substr($caption !== '' ? $caption : 'Dokumentasi Penyaluran', 0, 32),
                        $documentCode,
                    );
                    $url = InputSanitizer::cleanUrl((string) ($p['url'] ?? ''), $defaultProofUrl);

                    $disbursement->proofs()->create([
                        'code' => 'prf-'.$disbursement->id.'-'.($idx + 1).'-'.strtolower(Str::random(3)),
                        'url' => $url,
                        'caption' => $caption !== '' ? $caption : 'Dokumentasi penyaluran lapangan',
                        'sort_order' => $idx + 1,
                    ]);
                }
            }

            return $disbursement;
        });

        $this->ledgerService->recordAudit(
            'Penyaluran & Buku Besar',
            sprintf(
                'Mencatat penyaluran baru %s sebesar Rp %s.',
                $disbursement->document_code,
                number_format($disbursement->amount, 0, ',', '.'),
            ),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'disbursement' => $this->presenter->disbursementRecord($disbursement->fresh('proofs') ?? $disbursement),
            'ledger' => $this->presenter->transparencyLedger(),
        ], 201);
    }

    public function updateDisbursement(Request $request, string $code): JsonResponse
    {
        /** @var Disbursement $disbursement */
        $disbursement = Disbursement::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $akadType = in_array($request->input('akadType') ?? $request->input('akad_type'), ['wakaf', 'infaq'], true)
            ? (string) ($request->input('akadType') ?? $request->input('akad_type'))
            : $disbursement->akad_type;

        $amount = (int) ($request->input('amount') ?? $disbursement->amount);
        $balances = $this->ledgerService->getFundBalances();
        $previousSameFund = $disbursement->akad_type === $akadType ? $disbursement->amount : 0;
        $available = ($akadType === 'infaq' ? $balances['infaqBalance'] : $balances['wakafBalance']) + $previousSameFund;

        if ($amount <= 0 || $amount > $available) {
            return response()->json([
                'message' => 'Nominal penyaluran melebihi saldo pos dana tersedia.',
            ], 422);
        }

        $programTitle = InputSanitizer::cleanText(
            (string) ($request->input('programTitle') ?? $request->input('program_title') ?? $disbursement->program_title),
            200,
        );
        $beneficiaryUnit = InputSanitizer::cleanText(
            (string) ($request->input('beneficiaryUnit') ?? $request->input('beneficiary_unit') ?? $disbursement->beneficiary_unit),
            200,
        );
        $dateLabel = InputSanitizer::cleanText(
            (string) ($request->input('dateLabel') ?? $request->input('date_label') ?? $disbursement->date_label),
            60,
        );
        $documentCode = strtoupper(InputSanitizer::cleanText(
            (string) ($request->input('documentCode') ?? $request->input('document_code') ?? $disbursement->document_code),
            80,
        ));
        $usageNote = InputSanitizer::cleanText(
            (string) ($request->input('usageNote') ?? $request->input('usage_note') ?? $disbursement->usage_note),
            1500,
        );

        DB::transaction(function () use (
            $disbursement,
            $dateLabel,
            $programTitle,
            $beneficiaryUnit,
            $akadType,
            $amount,
            $usageNote,
            $documentCode,
            $request
        ): void {
            $disbursement->update([
                'date_label' => $dateLabel !== '' ? $dateLabel : $disbursement->date_label,
                'program_title' => $programTitle !== '' ? $programTitle : $disbursement->program_title,
                'beneficiary_unit' => $beneficiaryUnit !== '' ? $beneficiaryUnit : $disbursement->beneficiary_unit,
                'akad_type' => $akadType,
                'amount' => $amount,
                'usage_note' => $usageNote !== '' ? $usageNote : $disbursement->usage_note,
                'document_code' => $documentCode !== '' ? $documentCode : $disbursement->document_code,
            ]);

            $proofs = $request->input('proofImages') ?? $request->input('proof_images');
            if (is_array($proofs)) {
                $disbursement->proofs()->delete();
                foreach (array_values($proofs) as $idx => $p) {
                    if (! is_array($p)) {
                        continue;
                    }
                    $caption = InputSanitizer::cleanText((string) ($p['caption'] ?? 'Dokumentasi penyaluran lapangan'), 250);
                    $defaultProofUrl = WaqafDomainSeeder::proofImageDataUri(
                        mb_substr($caption !== '' ? $caption : 'Dokumentasi Penyaluran', 0, 32),
                        $documentCode,
                    );
                    $url = InputSanitizer::cleanUrl((string) ($p['url'] ?? ''), $defaultProofUrl);

                    $disbursement->proofs()->create([
                        'code' => 'prf-'.$disbursement->id.'-'.($idx + 1).'-'.strtolower(Str::random(3)),
                        'url' => $url,
                        'caption' => $caption !== '' ? $caption : 'Dokumentasi penyaluran lapangan',
                        'sort_order' => $idx + 1,
                    ]);
                }
            }
        });

        $this->ledgerService->recordAudit(
            'Penyaluran & Buku Besar',
            sprintf(
                'Memperbarui penyaluran %s sebesar Rp %s.',
                $disbursement->document_code,
                number_format($disbursement->amount, 0, ',', '.'),
            ),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'disbursement' => $this->presenter->disbursementRecord($disbursement->fresh('proofs') ?? $disbursement),
            'ledger' => $this->presenter->transparencyLedger(),
        ]);
    }

    public function destroyDisbursement(Request $request, string $code): JsonResponse
    {
        /** @var Disbursement $disbursement */
        $disbursement = Disbursement::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $docCode = $disbursement->document_code;
        $amount = $disbursement->amount;
        $disbursement->delete();

        $this->ledgerService->recordAudit(
            'Penyaluran & Buku Besar',
            sprintf('Menghapus catatan penyaluran %s (Rp %s).', $docCode, number_format($amount, 0, ',', '.')),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'deleted' => true,
            'ledger' => $this->presenter->transparencyLedger(),
        ]);
    }

    // =========================================================================
    // CMS (BANNERS & FAQS) CRUD
    // =========================================================================

    public function storeBanner(Request $request): JsonResponse
    {
        $imageAlt = InputSanitizer::cleanText(
            (string) ($request->input('imageAlt') ?? $request->input('image_alt') ?? ''),
            250,
        );
        if ($imageAlt === '') {
            return response()->json(['message' => 'Keterangan alt/judul banner wajib diisi.'], 422);
        }

        $imageUrl = InputSanitizer::cleanUrl(
            (string) ($request->input('imageUrl') ?? $request->input('image_url') ?? '/assets/banners/banner-wakaf-sarana.svg'),
            '/assets/banners/banner-wakaf-sarana.svg',
        );
        $linkUrl = InputSanitizer::cleanUrl(
            (string) ($request->input('linkUrl') ?? $request->input('link_url') ?? '/program'),
            '/program',
        );

        $sortOrder = (int) Banner::query()->max('sort_order') + 1;

        Banner::query()->create([
            'code' => 'banner-'.now()->format('His').'-'.strtolower(Str::random(4)),
            'image_url' => $imageUrl,
            'image_alt' => $imageAlt,
            'link_url' => $linkUrl,
            'sort_order' => $sortOrder,
            'is_active' => true,
        ]);

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Menambahkan slide banner baru "%s".', $imageAlt),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banners' => $this->presenter->banners(),
        ]);
    }

    public function updateBanner(Request $request, string $code): JsonResponse
    {
        /** @var Banner $banner */
        $banner = Banner::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $imageAlt = InputSanitizer::cleanText(
            (string) ($request->input('imageAlt') ?? $request->input('image_alt') ?? $banner->image_alt),
            250,
        );
        $imageUrl = InputSanitizer::cleanUrl(
            (string) ($request->input('imageUrl') ?? $request->input('image_url') ?? $banner->image_url),
            $banner->image_url,
        );
        $linkUrl = InputSanitizer::cleanUrl(
            (string) ($request->input('linkUrl') ?? $request->input('link_url') ?? $banner->link_url ?? '/program'),
            '/program',
        );

        $banner->update([
            'image_url' => $imageUrl,
            'image_alt' => $imageAlt !== '' ? $imageAlt : $banner->image_alt,
            'link_url' => $linkUrl,
        ]);

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Memperbarui slide banner "%s".', $banner->image_alt),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banners' => $this->presenter->banners(),
        ]);
    }

    public function destroyBanner(Request $request, string $code): JsonResponse
    {
        /** @var Banner $banner */
        $banner = Banner::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        if (Banner::query()->where('is_active', true)->count() <= 1) {
            return response()->json([
                'message' => 'Minimal 1 banner utama wajib tetap aktif di beranda.',
            ], 422);
        }

        $alt = $banner->image_alt;
        $banner->delete();

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Menghapus slide banner "%s".', $alt),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banners' => $this->presenter->banners(),
        ]);
    }

    public function storeFaq(Request $request): JsonResponse
    {
        $category = in_array($request->input('category'), ['wakaf-infaq', 'pembayaran', 'privasi-bukti'], true)
            ? (string) $request->input('category')
            : 'wakaf-infaq';
        $question = InputSanitizer::cleanText((string) $request->input('question', ''), 300);
        $answer = InputSanitizer::cleanText((string) $request->input('answer', ''), 2000);

        if ($question === '' || $answer === '') {
            return response()->json(['message' => 'Pertanyaan dan jawaban FAQ wajib diisi.'], 422);
        }

        $sortOrder = (int) Faq::query()->max('sort_order') + 1;

        Faq::query()->create([
            'code' => 'faq-'.now()->format('His').'-'.strtolower(Str::random(4)),
            'category' => $category,
            'question' => $question,
            'answer' => $answer,
            'sort_order' => $sortOrder,
            'is_active' => true,
        ]);

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Menambahkan pertanyaan FAQ baru "%s".', $question),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'faqs' => $this->presenter->faqs(),
        ]);
    }

    public function updateFaq(Request $request, string $code): JsonResponse
    {
        /** @var Faq $faq */
        $faq = Faq::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $category = in_array($request->input('category'), ['wakaf-infaq', 'pembayaran', 'privasi-bukti'], true)
            ? (string) $request->input('category')
            : $faq->category;
        $question = InputSanitizer::cleanText((string) ($request->input('question') ?? $faq->question), 300);
        $answer = InputSanitizer::cleanText((string) ($request->input('answer') ?? $faq->answer), 2000);

        $faq->update([
            'category' => $category,
            'question' => $question !== '' ? $question : $faq->question,
            'answer' => $answer !== '' ? $answer : $faq->answer,
        ]);

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Memperbarui pertanyaan FAQ "%s".', $faq->question),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'faqs' => $this->presenter->faqs(),
        ]);
    }

    public function destroyFaq(Request $request, string $code): JsonResponse
    {
        /** @var Faq $faq */
        $faq = Faq::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $question = $faq->question;
        $faq->delete();

        $this->ledgerService->recordAudit(
            'Konten & Publikasi',
            sprintf('Menghapus pertanyaan FAQ "%s".', $question),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'faqs' => $this->presenter->faqs(),
        ]);
    }

    // =========================================================================
    // USERS & RBAC CRUD
    // =========================================================================

    public function storeUser(Request $request): JsonResponse
    {
        $name = InputSanitizer::cleanText((string) $request->input('name', ''), 140);
        $email = strtolower(InputSanitizer::cleanText((string) $request->input('email', ''), 140));
        $phone = InputSanitizer::cleanText((string) $request->input('phone', '08117501199'), 32);
        $roleValue = (string) $request->input('role', UserRole::AdminKeuangan->value);
        $role = UserRole::tryFrom($roleValue) ?? UserRole::AdminKeuangan;
        $statusInput = $request->input('status');
        $isActive = is_bool($request->input('is_active'))
            ? (bool) $request->input('is_active')
            : ($statusInput !== 'Nonaktif');

        if ($name === '' || ! str_contains($email, '@')) {
            return response()->json(['message' => 'Nama dan email pengurus wajib diisi dengan benar.'], 422);
        }

        if (User::query()->where('email', $email)->exists()) {
            return response()->json(['message' => 'Email tersebut sudah terdaftar di sistem.'], 422);
        }

        $created = User::query()->create([
            'name' => $name,
            'email' => $email,
            'phone' => $phone !== '' ? $phone : '08117501199',
            'role' => $role,
            'is_active' => $isActive,
            'email_verified_at' => now(),
            'password' => Hash::make((string) ($request->input('password') ?: 'password')),
        ]);

        $this->ledgerService->recordAudit(
            'Pengurus & Audit Log',
            sprintf('Menambahkan pengurus baru %s sebagai %s.', $created->name, $role->label()),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'users' => $this->presenter->adminUsers(),
            'logs' => $this->presenter->auditLogs(),
        ]);
    }

    public function updateUser(Request $request, string $id): JsonResponse
    {
        $user = $this->findManagedUser($id);

        $name = InputSanitizer::cleanText((string) ($request->input('name') ?? $user->name), 140);
        $email = strtolower(InputSanitizer::cleanText((string) ($request->input('email') ?? $user->email), 140));
        $phone = InputSanitizer::cleanText((string) ($request->input('phone') ?? $user->phone ?? '08117501199'), 32);
        $roleValue = (string) ($request->input('role') ?? $user->resolvedRole()->value);
        $role = UserRole::tryFrom($roleValue) ?? $user->resolvedRole();

        $isActive = $request->has('status')
            ? ($request->input('status') !== 'Nonaktif')
            : ($request->has('is_active') ? (bool) $request->input('is_active') : $user->is_active);

        $user->update([
            'name' => $name !== '' ? $name : $user->name,
            'email' => str_contains($email, '@') ? $email : $user->email,
            'phone' => $phone !== '' ? $phone : $user->phone,
            'role' => $role,
            'is_active' => $isActive,
        ]);

        $this->ledgerService->recordAudit(
            'Pengurus & Audit Log',
            sprintf(
                'Memperbarui akun pengurus %s (%s, %s).',
                $user->name,
                $role->label(),
                $isActive ? 'Aktif' : 'Nonaktif',
            ),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'users' => $this->presenter->adminUsers(),
            'logs' => $this->presenter->auditLogs(),
        ]);
    }

    public function destroyUser(Request $request, string $id): JsonResponse
    {
        $target = $this->findManagedUser($id);

        if (
            $target->resolvedRole() === UserRole::SuperAdmin &&
            User::query()->where('role', UserRole::SuperAdmin->value)->count() <= 1
        ) {
            return response()->json([
                'message' => 'Akun Super Admin utama tidak dapat dihapus.',
            ], 422);
        }

        $name = $target->name;
        $email = $target->email;
        $target->delete();

        $this->ledgerService->recordAudit(
            'Pengurus & Audit Log',
            sprintf('Menghapus akun pengurus %s (%s).', $name, $email),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'users' => $this->presenter->adminUsers(),
            'logs' => $this->presenter->auditLogs(),
        ]);
    }

    // =========================================================================
    // FOUNDATION SETTINGS & OFFICIAL BANKS CRUD
    // =========================================================================

    public function updateSettings(Request $request): JsonResponse
    {
        $existing = FoundationSetting::query()->where('key', 'general')->first()?->value ?? [];

        $merged = [
            'foundationName' => InputSanitizer::cleanText(
                (string) ($request->input('foundationName') ?? $existing['foundationName'] ?? 'Yayasan Wakaf Islam Al-Fikri Riau'),
                200,
            ),
            'waqafBodyName' => InputSanitizer::cleanText(
                (string) ($request->input('waqafBodyName') ?? $existing['waqafBodyName'] ?? 'Badan Wakaf Al-Fikri'),
                200,
            ),
            'kemendikdasmenNo' => InputSanitizer::cleanText(
                (string) ($request->input('kemendikdasmenNo') ?? $existing['kemendikdasmenNo'] ?? 'Nomor 19'),
                200,
            ),
            'kemenkumhamNo' => InputSanitizer::cleanText(
                (string) ($request->input('kemenkumhamNo') ?? $existing['kemenkumhamNo'] ?? 'AHU-6809.AH.01.04.TAHUN 2011'),
                200,
            ),
            'phone' => InputSanitizer::cleanText(
                (string) ($request->input('phone') ?? $existing['phone'] ?? 'Telp. 0761-863587 / Fax. 28282'),
                120,
            ),
            'email' => InputSanitizer::cleanText(
                (string) ($request->input('email') ?? $existing['email'] ?? 'grahaalfikri@gmail.com'),
                140,
            ),
            'address' => InputSanitizer::cleanText(
                (string) ($request->input('address') ?? $existing['address'] ?? 'Jl. Paus No. 74 A / Jl. Paus No. 72 A, Pekanbaru'),
                400,
            ),
            'pledgeText' => InputSanitizer::cleanText(
                (string) ($request->input('pledgeText') ?? $existing['pledgeText'] ?? ''),
                1000,
            ),
            'signerName' => InputSanitizer::cleanText(
                (string) ($request->input('signerName') ?? $existing['signerName'] ?? 'H. Abdul Rasyid Suharto Pua Upa, M.Ed'),
                160,
            ),
            'waTemplate' => InputSanitizer::cleanText(
                (string) ($request->input('waTemplate') ?? $existing['waTemplate'] ?? ''),
                1000,
            ),
        ];

        $setting = FoundationSetting::query()->updateOrCreate(
            ['key' => 'general'],
            ['value' => $merged],
        );

        $this->ledgerService->recordAudit(
            'Pengaturan Lembaga',
            'Memperbarui konfigurasi identitas resmi yayasan, pejabat sertifikat, dan template notifikasi.',
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'settings' => $setting->value,
        ]);
    }

    public function storeBank(Request $request): JsonResponse
    {
        $bankName = InputSanitizer::cleanText(
            (string) ($request->input('bankName') ?? $request->input('bank_name') ?? ''),
            140,
        );
        $accountNumber = InputSanitizer::cleanText(
            (string) ($request->input('accountNumber') ?? $request->input('account_number') ?? ''),
            60,
        );
        $accountHolder = InputSanitizer::cleanText(
            (string) ($request->input('accountHolder') ?? $request->input('account_holder') ?? ''),
            180,
        );
        $fundDesignation = in_array($request->input('fundDesignation') ?? $request->input('fund_designation'), ['Wakaf', 'Infaq & Operasional'], true)
            ? (string) ($request->input('fundDesignation') ?? $request->input('fund_designation'))
            : 'Wakaf';

        if ($bankName === '' || $accountNumber === '' || $accountHolder === '') {
            return response()->json(['message' => 'Nama bank, nomor rekening, dan atas nama rekening wajib diisi.'], 422);
        }

        OfficialBankAccount::query()->create([
            'code' => 'bnk-'.now()->format('His').'-'.strtolower(Str::random(4)),
            'bank_name' => $bankName,
            'account_number' => $accountNumber,
            'account_holder' => $accountHolder,
            'fund_designation' => $fundDesignation,
            'is_active' => true,
        ]);

        $this->ledgerService->recordAudit(
            'Pengaturan Lembaga',
            sprintf('Menambahkan rekening resmi %s (%s).', $bankName, $accountNumber),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banks' => $this->presenter->officialBanks(),
        ]);
    }

    public function updateBank(Request $request, string $code): JsonResponse
    {
        /** @var OfficialBankAccount $bank */
        $bank = OfficialBankAccount::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $bankName = InputSanitizer::cleanText(
            (string) ($request->input('bankName') ?? $request->input('bank_name') ?? $bank->bank_name),
            140,
        );
        $accountNumber = InputSanitizer::cleanText(
            (string) ($request->input('accountNumber') ?? $request->input('account_number') ?? $bank->account_number),
            60,
        );
        $accountHolder = InputSanitizer::cleanText(
            (string) ($request->input('accountHolder') ?? $request->input('account_holder') ?? $bank->account_holder),
            180,
        );
        $fundDesignation = in_array($request->input('fundDesignation') ?? $request->input('fund_designation'), ['Wakaf', 'Infaq & Operasional'], true)
            ? (string) ($request->input('fundDesignation') ?? $request->input('fund_designation'))
            : $bank->fund_designation;

        $bank->update([
            'bank_name' => $bankName !== '' ? $bankName : $bank->bank_name,
            'account_number' => $accountNumber !== '' ? $accountNumber : $bank->account_number,
            'account_holder' => $accountHolder !== '' ? $accountHolder : $bank->account_holder,
            'fund_designation' => $fundDesignation,
        ]);

        $this->ledgerService->recordAudit(
            'Pengaturan Lembaga',
            sprintf('Memperbarui rekening resmi %s (%s).', $bank->bank_name, $bank->account_number),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banks' => $this->presenter->officialBanks(),
        ]);
    }

    public function destroyBank(Request $request, string $code): JsonResponse
    {
        /** @var OfficialBankAccount $bank */
        $bank = OfficialBankAccount::query()
            ->where('code', $code)
            ->orWhere('id', $code)
            ->firstOrFail();

        $label = $bank->bank_name.' ('.$bank->account_number.')';
        $bank->delete();

        $this->ledgerService->recordAudit(
            'Pengaturan Lembaga',
            sprintf('Menghapus rekening resmi %s.', $label),
            $request->user(),
            $request->ip(),
        );

        return response()->json([
            'banks' => $this->presenter->officialBanks(),
        ]);
    }

    private function findProgram(string $codeOrSlug): Program
    {
        /** @var Program $program */
        $program = Program::query()
            ->where('code', $codeOrSlug)
            ->orWhere('slug', $codeOrSlug)
            ->firstOrFail();

        return $program;
    }

    private function findManagedUser(string $rawId): User
    {
        $numericId = (int) (preg_replace('/\D+/', '', $rawId) ?: 0);

        /** @var User $user */
        $user = User::query()->findOrFail($numericId);

        return $user;
    }
}

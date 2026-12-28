<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Program;
use App\Models\User;
use App\Support\InputSanitizer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WaqafLedgerService
{
    public const BASELINE_WAKAF_COLLECTED = 0;

    public const BASELINE_INFAQ_COLLECTED = 0;

    public const BASELINE_PAID_TRANSACTIONS = 0;

    /**
     * Create a new donation record safely inside an atomic database transaction.
     *
     * @param  array<string, mixed>  $data
     */
    public function createDonation(array $data, ?User $user = null, ?string $ipAddress = null): Donation
    {
        return DB::transaction(function () use ($data, $user, $ipAddress): Donation {
            $programSlug = InputSanitizer::cleanText((string) ($data['program_slug'] ?? ''), 160);
            $program = Program::query()
                ->where('slug', $programSlug)
                ->lockForUpdate()
                ->first();

            $akadType = in_array($data['akad_type'] ?? null, ['wakaf', 'infaq'], true)
                ? (string) $data['akad_type']
                : ($program?->akad_type ?? 'wakaf');

            $baseAmount = max(10_000, (int) ($data['base_amount'] ?? 50_000));
            $channelCode = InputSanitizer::cleanText((string) ($data['payment_channel_code'] ?? 'qris'), 32);
            $status = in_array($data['status'] ?? null, ['pending', 'paid', 'expired', 'failed'], true)
                ? (string) $data['status']
                : 'pending';

            $sequenceCount = Donation::query()->lockForUpdate()->count() + 100105;
            $suffix = substr((string) $sequenceCount, -6);
            $invoiceNo = 'AF-2611-'.$suffix;
            $publicCode = '01J9AF'.strtoupper(Str::random(6)).$suffix;

            $donorName = InputSanitizer::cleanText((string) ($data['donor_name'] ?? 'Hamba Allah'), 140);
            if ($donorName === '') {
                $donorName = 'Hamba Allah';
            }

            $rawPhone = (string) ($data['phone'] ?? $data['donor_phone'] ?? '081234567890');
            $normalizedPhone = InputSanitizer::normalizePhone($rawPhone);
            $onBehalfOf = InputSanitizer::cleanText((string) ($data['on_behalf_of'] ?? ''), 160);
            $prayer = InputSanitizer::cleanText((string) ($data['prayer'] ?? ''), 500);
            $donorEmail = isset($data['donor_email']) && is_string($data['donor_email'])
                ? InputSanitizer::cleanText($data['donor_email'], 140)
                : ($user?->email);

            $expiryMinutes = max(15, (int) ($data['expiry_minutes'] ?? 15));

            $donation = Donation::query()->create([
                'public_code' => $publicCode,
                'invoice_no' => $invoiceNo,
                'program_id' => $program?->id,
                'user_id' => $user?->id,
                'program_slug' => $program?->slug ?? ($programSlug !== '' ? $programSlug : 'pembangunan-masjid-green-school'),
                'program_title' => $program?->title ?? InputSanitizer::cleanText((string) ($data['program_title'] ?? 'Program Wakaf Al-Fikri'), 200),
                'akad_type' => $akadType,
                'donor_name' => $donorName,
                'donor_phone' => InputSanitizer::cleanText($rawPhone, 32),
                'normalized_phone' => $normalizedPhone !== '' ? $normalizedPhone : '081234567890',
                'donor_email' => $donorEmail ?: null,
                'is_anonymous' => (bool) ($data['hide_donor_name'] ?? $data['is_anonymous'] ?? false),
                'on_behalf_of' => $onBehalfOf !== '' ? $onBehalfOf : null,
                'prayer' => $prayer !== '' ? $prayer : null,
                'base_amount' => $baseAmount,
                'fee_amount' => 0,
                'total_amount' => $baseAmount,
                'fee_covered_by_donor' => false,
                'payment_channel_code' => $channelCode,
                'payment_code' => $this->generatePaymentCode($channelCode, $suffix),
                'status' => $status,
                'certificate_code' => $status === 'paid'
                    ? ($akadType === 'infaq' ? 'SAI/UPZ-AF/2026/'.$suffix : 'SAW/BW-AF/2026/'.$suffix)
                    : null,
                'source' => InputSanitizer::cleanText((string) ($data['source'] ?? 'web'), 24),
                'paid_at' => $status === 'paid' ? now() : null,
                'expires_at' => now()->addMinutes($expiryMinutes),
                'ip_address' => $ipAddress,
            ]);

            if ($status === 'paid' && $program) {
                $program->increment('collected_amount', $baseAmount);
                $program->increment('donor_count');
            }

            return $donation;
        });
    }

    /**
     * Transition donation status atomically and update program totals when becoming paid or refunded.
     */
    public function updateDonationStatus(Donation $donation, string $nextStatus, ?User $actor = null): Donation
    {
        return DB::transaction(function () use ($donation, $nextStatus, $actor): Donation {
            /** @var Donation $locked */
            $locked = Donation::query()->lockForUpdate()->findOrFail($donation->id);
            $previousStatus = $locked->status;

            if ($previousStatus === $nextStatus) {
                return $locked;
            }

            $suffix = substr(preg_replace('/\D+/', '', $locked->invoice_no) ?: '100100', -6);

            $locked->status = $nextStatus;
            if ($nextStatus === 'paid') {
                $locked->paid_at = $locked->paid_at ?? now();
                if (! $locked->certificate_code) {
                    $prefix = $locked->akad_type === 'infaq' ? 'SAI/UPZ-AF/2026/' : 'SAW/BW-AF/2026/';
                    $locked->certificate_code = $prefix.$suffix;
                }
            } elseif ($nextStatus === 'pending') {
                $locked->paid_at = null;
                $locked->expires_at = now()->addMinutes(15);
            } else {
                $locked->paid_at = null;
            }

            $locked->save();

            if ($locked->program_id) {
                /** @var Program|null $program */
                $program = Program::query()->lockForUpdate()->find($locked->program_id);
                if ($program) {
                    if ($previousStatus !== 'paid' && $nextStatus === 'paid') {
                        $program->increment('collected_amount', $locked->base_amount);
                        $program->increment('donor_count');
                    } elseif ($previousStatus === 'paid' && $nextStatus !== 'paid') {
                        $program->decrement('collected_amount', min($program->collected_amount, $locked->base_amount));
                        $program->decrement('donor_count', min($program->donor_count, 1));
                    }
                }
            }

            if ($actor) {
                $this->recordAudit(
                    'Donasi & Verifikasi',
                    sprintf(
                        'Mengubah status transaksi %s dari %s menjadi %s.',
                        $locked->invoice_no,
                        strtoupper($previousStatus),
                        strtoupper($nextStatus),
                    ),
                    $actor,
                );
            }

            return $locked->fresh() ?? $locked;
        });
    }

    /**
     * Update donation details safely inside a transaction and adjust program totals if needed.
     *
     * @param  array<string, mixed>  $patch
     */
    public function updateDonationDetails(Donation $donation, array $patch, ?User $actor = null): Donation
    {
        return DB::transaction(function () use ($donation, $patch, $actor): Donation {
            /** @var Donation $locked */
            $locked = Donation::query()->lockForUpdate()->findOrFail($donation->id);
            $previousStatus = $locked->status;
            $previousAmount = $locked->base_amount;

            if (isset($patch['program_slug'])) {
                $prog = Program::query()->where('slug', (string) $patch['program_slug'])->first();
                if ($prog) {
                    $locked->program_id = $prog->id;
                    $locked->program_slug = $prog->slug;
                    $locked->program_title = $prog->title;
                }
            }

            if (isset($patch['donor_name'])) {
                $cleanDonor = InputSanitizer::cleanText((string) $patch['donor_name'], 140);
                $locked->donor_name = $cleanDonor !== '' ? $cleanDonor : 'Hamba Allah';
                $locked->is_anonymous = $locked->donor_name === 'Hamba Allah';
            }

            if (array_key_exists('on_behalf_of', $patch)) {
                $cleanBehalf = InputSanitizer::cleanText((string) ($patch['on_behalf_of'] ?? ''), 160);
                $locked->on_behalf_of = $cleanBehalf !== '' ? $cleanBehalf : null;
            }

            if (array_key_exists('prayer', $patch)) {
                $cleanPrayer = InputSanitizer::cleanText((string) ($patch['prayer'] ?? ''), 500);
                $locked->prayer = $cleanPrayer !== '' ? $cleanPrayer : null;
            }

            if (isset($patch['base_amount'])) {
                $locked->base_amount = max(10_000, (int) $patch['base_amount']);
                $locked->total_amount = $locked->base_amount;
            }

            if (isset($patch['akad_type']) && in_array($patch['akad_type'], ['wakaf', 'infaq'], true)) {
                $locked->akad_type = (string) $patch['akad_type'];
            }

            if (isset($patch['payment_channel_code'])) {
                $locked->payment_channel_code = InputSanitizer::cleanText((string) $patch['payment_channel_code'], 32);
            }

            $nextStatus = isset($patch['status']) && in_array($patch['status'], ['pending', 'paid', 'expired', 'failed'], true)
                ? (string) $patch['status']
                : $locked->status;

            $locked->status = $nextStatus;
            $suffix = substr(preg_replace('/\D+/', '', $locked->invoice_no) ?: '100100', -6);

            if ($nextStatus === 'paid') {
                $locked->paid_at = $locked->paid_at ?? now();
                if (! $locked->certificate_code) {
                    $prefix = $locked->akad_type === 'infaq' ? 'SAI/UPZ-AF/2026/' : 'SAW/BW-AF/2026/';
                    $locked->certificate_code = $prefix.$suffix;
                }
            } else {
                $locked->paid_at = null;
            }

            $locked->save();

            if ($locked->program_id) {
                /** @var Program|null $program */
                $program = Program::query()->lockForUpdate()->find($locked->program_id);
                if ($program) {
                    if ($previousStatus !== 'paid' && $nextStatus === 'paid') {
                        $program->increment('collected_amount', $locked->base_amount);
                        $program->increment('donor_count');
                    } elseif ($previousStatus === 'paid' && $nextStatus !== 'paid') {
                        $program->decrement('collected_amount', min($program->collected_amount, $previousAmount));
                        $program->decrement('donor_count', min($program->donor_count, 1));
                    } elseif ($previousStatus === 'paid' && $nextStatus === 'paid' && $previousAmount !== $locked->base_amount) {
                        $diff = $locked->base_amount - $previousAmount;
                        if ($diff > 0) {
                            $program->increment('collected_amount', $diff);
                        } else {
                            $program->decrement('collected_amount', min($program->collected_amount, abs($diff)));
                        }
                    }
                }
            }

            if ($actor) {
                $this->recordAudit(
                    'Donasi & Verifikasi',
                    sprintf(
                        'Memperbarui rincian transaksi %s (%s, Rp %s).',
                        $locked->invoice_no,
                        $locked->donorDisplayName(),
                        number_format($locked->base_amount, 0, ',', '.'),
                    ),
                    $actor,
                );
            }

            return $locked->fresh() ?? $locked;
        });
    }

    /**
     * Calculate live fund balances (wakaf vs infaq) from baseline + paid donations - disbursements.
     *
     * @return array{
     *   wakafCollected: int,
     *   wakafDisbursed: int,
     *   wakafBalance: int,
     *   infaqCollected: int,
     *   infaqDisbursed: int,
     *   infaqBalance: int,
     *   totalCollected: int,
     *   totalDisbursed: int,
     *   managedBalance: int,
     *   totalPaidTransactions: int
     * }
     */
    public function getFundBalances(): array
    {
        $paidWakafAdd = (int) Donation::query()
            ->where('status', 'paid')
            ->where('akad_type', 'wakaf')
            ->sum('base_amount');

        $paidInfaqAdd = (int) Donation::query()
            ->where('status', 'paid')
            ->where('akad_type', 'infaq')
            ->sum('base_amount');

        $paidTxAdd = (int) Donation::query()
            ->where('status', 'paid')
            ->count();

        $wakafCollected = self::BASELINE_WAKAF_COLLECTED + $paidWakafAdd;
        $infaqCollected = self::BASELINE_INFAQ_COLLECTED + $paidInfaqAdd;

        $wakafDisbursed = (int) Disbursement::query()
            ->where('akad_type', 'wakaf')
            ->sum('amount');

        $infaqDisbursed = (int) Disbursement::query()
            ->where('akad_type', 'infaq')
            ->sum('amount');

        $wakafBalance = max(0, $wakafCollected - $wakafDisbursed);
        $infaqBalance = max(0, $infaqCollected - $infaqDisbursed);
        $totalCollected = $wakafCollected + $infaqCollected;
        $totalDisbursed = $wakafDisbursed + $infaqDisbursed;

        return [
            'wakafCollected' => $wakafCollected,
            'wakafDisbursed' => $wakafDisbursed,
            'wakafBalance' => $wakafBalance,
            'infaqCollected' => $infaqCollected,
            'infaqDisbursed' => $infaqDisbursed,
            'infaqBalance' => $infaqBalance,
            'totalCollected' => $totalCollected,
            'totalDisbursed' => $totalDisbursed,
            'managedBalance' => max(0, $totalCollected - $totalDisbursed),
            'totalPaidTransactions' => self::BASELINE_PAID_TRANSACTIONS + $paidTxAdd,
        ];
    }

    public function recordAudit(string $module, string $action, ?User $user = null, ?string $ip = null): AuditLog
    {
        return AuditLog::query()->create([
            'user_id' => $user?->id,
            'code' => 'log-'.now()->format('YmdHis').'-'.strtolower(Str::random(4)),
            'timestamp_label' => now()->format('Y-m-d H:i').' WIB',
            'actor' => $user?->name ?? 'Sistem Pengurus Al-Fikri',
            'role' => $user ? $user->resolvedRole()->label() : 'Sistem',
            'module' => InputSanitizer::cleanText($module, 80),
            'action' => InputSanitizer::cleanText($action, 500),
            'ip_address' => $ip,
        ]);
    }

    public function generatePaymentCode(string $channelCode, string $sequenceSuffix): string
    {
        return match ($channelCode) {
            'qris' => '00020101021226610014ID.CO.ALFIKRI.WWW01189360050300'.$sequenceSuffix,
            'va_bsi' => '9008812611'.$sequenceSuffix,
            'va_bri' => '2621502611'.$sequenceSuffix,
            'va_bni' => '8808102611'.$sequenceSuffix,
            'va_mandiri' => '7001202611'.$sequenceSuffix,
            'va_bca' => '3901502611'.$sequenceSuffix,
            'gopay' => 'GOPAY-AF-'.$sequenceSuffix,
            'shopeepay' => 'SPAY-AF-'.$sequenceSuffix,
            default => '9008812611'.$sequenceSuffix,
        };
    }
}

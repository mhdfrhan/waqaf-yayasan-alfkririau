<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Models\Program;
use App\Services\MidtransService;
use App\Services\WaqafLedgerService;
use App\Services\WaqafPresenter;
use App\Support\InputSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DonationController extends Controller
{
    public function __construct(
        protected WaqafLedgerService $ledgerService,
        protected WaqafPresenter $presenter,
        protected MidtransService $midtransService,
    ) {}

    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'programSlug' => ['required', 'string'],
            'akadType' => ['nullable', 'string', Rule::in(['wakaf', 'infaq'])],
            'baseAmount' => ['required', 'integer', 'min:10000'],
            'donorName' => ['required', 'string', 'min:2', 'max:140'],
            'phone' => ['required', 'string', 'min:8', 'max:32'],
            'hideDonorName' => ['nullable', 'boolean'],
            'onBehalfOf' => ['nullable', 'string', 'max:160'],
            'prayer' => ['nullable', 'string', 'max:500'],
            'paymentChannelCode' => ['required', 'string', 'max:32'],
            'expiryMinutes' => ['nullable', 'integer'],
        ]);

        $donation = $this->ledgerService->createDonation([
            'program_slug' => InputSanitizer::cleanText($validated['programSlug'], 160),
            'akad_type' => isset($validated['akadType']) ? InputSanitizer::cleanText($validated['akadType'], 20) : null,
            'base_amount' => (int) $validated['baseAmount'],
            'donor_name' => InputSanitizer::cleanText($validated['donorName'], 140),
            'phone' => InputSanitizer::cleanText($validated['phone'], 32),
            'hide_donor_name' => (bool) ($validated['hideDonorName'] ?? false),
            'on_behalf_of' => isset($validated['onBehalfOf']) ? InputSanitizer::cleanText($validated['onBehalfOf'], 160) : null,
            'prayer' => isset($validated['prayer']) ? InputSanitizer::cleanText($validated['prayer'], 500) : null,
            'payment_channel_code' => InputSanitizer::cleanText($validated['paymentChannelCode'], 32),
            'expiry_minutes' => (int) ($validated['expiryMinutes'] ?? 15),
        ], $request->user(), $request->ip());
        $program = $donation->program_id
            ? Program::query()->find($donation->program_id)
            : Program::query()->where('slug', $donation->program_slug)->first();

        $updates = [];
        $charge = $this->midtransService->createChargeTransaction($donation, $program);
        if ($charge) {
            if (! empty($charge['qr_string'])) {
                $updates['payment_code'] = $charge['qr_string'];
            }
            if (! empty($charge['qr_image_url'])) {
                $updates['qr_image_url'] = $charge['qr_image_url'];
            }
            if (! empty($charge['va_number'])) {
                $updates['payment_code'] = $charge['va_number'];
            }
        }

        $snap = $this->midtransService->createSnapTransaction($donation, $program);
        if ($snap) {
            $updates['snap_token'] = $snap['token'];
            $updates['snap_redirect_url'] = $snap['redirect_url'];
        }

        if (! empty($updates)) {
            $donation->update($updates);
            $donation->refresh();
        }

        if ($request->wantsJson()) {
            return response()->json([
                'receipt' => $this->presenter->donationReceipt($donation),
            ], 201);
        }

        return redirect()->route('donations.status', ['code' => $donation->public_code]);
    }

    public function status(string $code): Response
    {
        $cleanCode = InputSanitizer::cleanText($code, 64);

        $donation = Donation::query()
            ->whereRaw('UPPER(public_code) = ?', [strtoupper($cleanCode)])
            ->orWhereRaw('UPPER(invoice_no) = ?', [strtoupper($cleanCode)])
            ->first();

        return Inertia::render('public/donation/status', [
            'code' => $cleanCode,
            'receipt' => $donation ? $this->presenter->donationReceipt($donation) : null,
            'midtransClientKey' => $this->midtransService->getClientKey(),
            'midtransSnapUrl' => $this->midtransService->getSnapUrl(),
        ]);
    }

    public function checkStatus(string $code): JsonResponse
    {
        $cleanCode = InputSanitizer::cleanText($code, 64);

        $donation = Donation::query()
            ->select('id', 'public_code', 'invoice_no', 'status', 'paid_at', 'certificate_code', 'total_amount')
            ->whereRaw('UPPER(public_code) = ?', [strtoupper($cleanCode)])
            ->orWhereRaw('UPPER(invoice_no) = ?', [strtoupper($cleanCode)])
            ->first();

        if (! $donation) {
            return response()->json([
                'status' => 'not_found',
                'isPaid' => false,
            ], 404);
        }

        return response()->json([
            'status' => $donation->status,
            'isPaid' => $donation->status === 'paid',
            'paidAtIso' => $donation->paid_at?->toIso8601String(),
            'certificateCode' => $donation->certificate_code,
            'totalAmount' => $donation->total_amount,
        ], 200);
    }

    public function simulateStatus(Request $request, string $code): JsonResponse|RedirectResponse
    {
        $request->validate([
            'status' => ['required', 'string', Rule::in(['pending', 'paid', 'expired', 'failed'])],
        ]);

        $cleanCode = InputSanitizer::cleanText($code, 64);

        $donation = Donation::query()
            ->whereRaw('UPPER(public_code) = ?', [strtoupper($cleanCode)])
            ->orWhereRaw('UPPER(invoice_no) = ?', [strtoupper($cleanCode)])
            ->firstOrFail();

        $updated = $this->ledgerService->updateDonationStatus(
            $donation,
            $request->string('status')->toString(),
            $request->user(),
        );

        if ($request->wantsJson()) {
            return response()->json([
                'receipt' => $this->presenter->donationReceipt($updated),
            ]);
        }

        return back();
    }

    public function lookup(): Response
    {
        return Inertia::render('public/donation/lookup');
    }

    public function verifyLookup(Request $request): JsonResponse
    {
        $request->validate([
            'invoiceNo' => ['required', 'string'],
            'phone' => ['required', 'string'],
        ]);

        $invoiceNo = InputSanitizer::cleanText($request->string('invoiceNo')->toString(), 64);
        $normalizedPhone = InputSanitizer::normalizePhone($request->string('phone')->toString());

        $donation = Donation::query()
            ->whereRaw('UPPER(invoice_no) = ?', [strtoupper($invoiceNo)])
            ->where('normalized_phone', $normalizedPhone)
            ->first();

        if (! $donation) {
            return response()->json([
                'message' => 'Data donasi dengan kombinasi nomor referensi dan WhatsApp tersebut tidak ditemukan.',
            ], 422);
        }

        return response()->json([
            'receipt' => $this->presenter->donationReceipt($donation),
            'redirectUrl' => '/donasi/'.$donation->public_code,
        ]);
    }
}

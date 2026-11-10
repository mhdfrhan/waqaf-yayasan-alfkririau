<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use App\Services\WaqafPresenter;
use App\Support\InputSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DonorDashboardController extends Controller
{
    public function __construct(
        protected WaqafPresenter $presenter,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $normalizedPhone = $user ? InputSanitizer::normalizePhone($user->phone) : '';

        $donations = Donation::query()
            ->when($user, function ($query) use ($user, $normalizedPhone): void {
                $query->where('user_id', $user->id);

                if ($normalizedPhone !== '') {
                    $query->orWhere('normalized_phone', $normalizedPhone);
                }
            })
            ->latest('id')
            ->get();

        return Inertia::render('dashboard', [
            'receipts' => $donations
                ->map(fn (Donation $d): array => $this->presenter->donationReceipt($d))
                ->values()
                ->all(),
        ]);
    }

    public function linkGuestDonation(Request $request): JsonResponse
    {
        $request->validate([
            'invoiceNo' => ['required', 'string'],
        ]);

        $invoiceNo = InputSanitizer::cleanText($request->string('invoiceNo')->toString(), 64);

        $donation = Donation::query()
            ->whereRaw('UPPER(invoice_no) = ?', [strtoupper($invoiceNo)])
            ->first();

        if (! $donation) {
            return response()->json([
                'message' => 'Nomor Referensi Invoice tidak ditemukan.',
            ], 422);
        }

        $user = $request->user();
        if ($donation->user_id !== null && $user && $donation->user_id !== $user->id) {
            return response()->json([
                'message' => 'Invoice ini sudah tertaut ke akun wakif lain dan tidak dapat diklaim ulang.',
            ], 403);
        }

        $donation->update([
            'user_id' => $user?->id,
        ]);

        return response()->json([
            'receipt' => $this->presenter->donationReceipt($donation),
            'message' => 'Invoice berhasil ditautkan ke portofolio akun Anda.',
        ]);
    }
}

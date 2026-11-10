<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Services\MidtransService;
use App\Services\WaqafLedgerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __construct(
        protected MidtransService $midtransService,
        protected WaqafLedgerService $ledgerService,
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $orderId = (string) $request->input('order_id', '');
        $statusCode = (string) $request->input('status_code', '');
        $grossAmount = (string) $request->input('gross_amount', '');
        $signatureKey = (string) $request->input('signature_key', '');
        $transactionStatus = (string) $request->input('transaction_status', '');
        $fraudStatus = (string) $request->input('fraud_status', '');
        $paymentType = (string) $request->input('payment_type', '');

        Log::info('Received Midtrans Webhook Notification', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'transaction_status' => $transactionStatus,
            'payment_type' => $paymentType,
        ]);

        if (! $this->midtransService->verifyNotificationSignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            Log::warning('Midtrans Webhook rejected: Invalid signature key', [
                'order_id' => $orderId,
                'signature' => $signatureKey,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Invalid signature key',
            ], 403);
        }
        // Handle Midtrans Dashboard "Test Notification"
        if (str_starts_with($orderId, 'payment_notif_test_') || str_starts_with($orderId, 'test-') || $orderId === 'test') {
            Log::info('Midtrans dashboard test notification received and verified successfully', ['order_id' => $orderId]);

            return response()->json([
                'status' => 'success',
                'message' => 'Midtrans test notification received and verified successfully',
            ], 200);
        }

        /** @var Donation|null $donation */
        $donation = Donation::query()
            ->where('invoice_no', $orderId)
            ->orWhere('public_code', $orderId)
            ->first();

        if (! $donation) {
            Log::error('Midtrans Webhook order not found in database', ['order_id' => $orderId]);

            return response()->json([
                'status' => 'error',
                'message' => 'Order donation not found',
            ], 404);
        }

        // Map Midtrans payment channels to local channel codes if possible
        $patch = [];
        if ($paymentType !== '') {
            $mappedChannel = match ($paymentType) {
                'qris', 'gopay', 'shopeepay' => 'qris',
                'bank_transfer', 'echannel' => 'va_bsi',
                default => $donation->payment_channel_code,
            };
            $patch['payment_channel_code'] = $mappedChannel;
        }

        // Process status transitions
        if ($transactionStatus === 'capture') {
            if ($fraudStatus === 'accept') {
                $patch['status'] = 'paid';
                $this->ledgerService->updateDonationDetails($donation, $patch);
                $this->ledgerService->recordAudit(
                    'Donasi & Verifikasi',
                    sprintf('Pembayaran invoice %s terverifikasi LUNAS via Midtrans capture (%s).', $donation->invoice_no, $paymentType),
                    null,
                    $request->ip(),
                );
            }
        } elseif ($transactionStatus === 'settlement') {
            $patch['status'] = 'paid';
            $this->ledgerService->updateDonationDetails($donation, $patch);
            $this->ledgerService->recordAudit(
                'Donasi & Verifikasi',
                sprintf('Pembayaran invoice %s terverifikasi LUNAS via Midtrans settlement (%s).', $donation->invoice_no, $paymentType),
                null,
                $request->ip(),
            );
        } elseif ($transactionStatus === 'pending') {
            $patch['status'] = 'pending';
            $this->ledgerService->updateDonationDetails($donation, $patch);
        } elseif ($transactionStatus === 'expire') {
            $patch['status'] = 'expired';
            $this->ledgerService->updateDonationDetails($donation, $patch);
        } elseif (in_array($transactionStatus, ['cancel', 'deny'], true)) {
            $patch['status'] = 'failed';
            $this->ledgerService->updateDonationDetails($donation, $patch);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Notification handled successfully',
        ], 200);
    }

    public function info(): JsonResponse
    {
        return response()->json([
            'status' => 'active',
            'gateway' => 'Midtrans Snap Webhook Notification Endpoint',
            'environment' => config('services.midtrans.is_production') ? 'production' : 'sandbox',
            'accepted_method' => 'POST',
            'note' => 'Kirimkan notifikasi pembayaran via HTTP POST dengan signature key SHA512 yang valid.',
        ]);
    }
}

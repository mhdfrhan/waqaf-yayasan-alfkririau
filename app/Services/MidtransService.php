<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\Program;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class MidtransService
{
    public function __construct(
        protected ?string $serverKey = null,
        protected ?string $clientKey = null,
        protected bool $isProduction = false,
        protected ?string $snapUrl = null,
    ) {
        $this->serverKey = $serverKey ?? (string) config('services.midtrans.server_key', '');
        $this->clientKey = $clientKey ?? (string) config('services.midtrans.client_key', '');
        $this->isProduction = $isProduction || (bool) config('services.midtrans.is_production', false);
        $this->snapUrl = $snapUrl ?? (string) config('services.midtrans.snap_url', 'https://app.sandbox.midtrans.com/snap/snap.js');
    }

    /**
     * Create a Snap payment transaction on Midtrans Sandbox or Production.
     *
     * @return array{token: string, redirect_url: string}|null
     */
    public function createSnapTransaction(Donation $donation, ?Program $program = null): ?array
    {
        if (trim($this->serverKey) === '') {
            Log::warning('Midtrans server key is empty; skipping Snap API request.');

            return null;
        }

        $endpoint = $this->isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $rawTitle = $program?->title ?? $donation->program_title;
        $cleanTitle = mb_substr(preg_replace('/[^\p{L}\p{N}\s\-\.]/u', '', $rawTitle) ?: 'Wakaf Infaq Al-Fikri', 0, 48);

        $payload = [
            'transaction_details' => [
                'order_id' => $donation->invoice_no,
                'gross_amount' => (int) $donation->total_amount,
            ],
            'customer_details' => [
                'first_name' => $donation->donorDisplayName(),
                'phone' => $donation->normalized_phone ?: $donation->donor_phone,
                'email' => $donation->donor_email ?: 'wakif@alfikririau.org',
            ],
            'item_details' => [
                [
                    'id' => mb_substr((string) ($program?->slug ?? $donation->program_slug), 0, 48),
                    'price' => (int) $donation->total_amount,
                    'quantity' => 1,
                    'name' => $cleanTitle,
                    'category' => ucfirst($donation->akad_type),
                ],
            ],
            'enabled_payments' => [
                'other_qris',
                'bsi_va',
            ],
            'callbacks' => [
                'finish' => url("/donasi/{$donation->public_code}"),
            ],
        ];

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->withHeaders([
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->timeout(15)
                ->retry(2, 500)
                ->post($endpoint, $payload);

            if (! $response->successful()) {
                Log::error('Midtrans Snap API returned error status', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'invoice' => $donation->invoice_no,
                ]);

                return null;
            }

            $data = $response->json();
            if (is_array($data) && isset($data['token'])) {
                return [
                    'token' => (string) $data['token'],
                    'redirect_url' => (string) ($data['redirect_url'] ?? ''),
                ];
            }

            return null;
        } catch (Throwable $e) {
            Log::error('Exception while contacting Midtrans Snap API: '.$e->getMessage(), [
                'invoice' => $donation->invoice_no,
            ]);

            return null;
        }
    }

    /**
     * Charge directly via Midtrans Core API (/v2/charge).
     * Retrieves official Midtrans qr_string and actions qr_image_url for QRIS,
     * or official Midtrans BSI virtual account number for BSI VA.
     *
     * @return array{
     *   payment_type: string,
     *   qr_string?: string|null,
     *   qr_image_url?: string|null,
     *   va_number?: string|null,
     *   transaction_id?: string
     * }|null
     */
    public function createChargeTransaction(Donation $donation, ?Program $program = null): ?array
    {
        if (trim($this->serverKey) === '') {
            return null;
        }

        $endpoint = $this->isProduction
            ? 'https://api.midtrans.com/v2/charge'
            : 'https://api.sandbox.midtrans.com/v2/charge';

        $rawTitle = $program?->title ?? $donation->program_title;
        $cleanTitle = mb_substr(preg_replace('/[^\p{L}\p{N}\s\-\.]/u', '', $rawTitle) ?: 'Wakaf Infaq Al-Fikri', 0, 48);

        $payload = [
            'transaction_details' => [
                'order_id' => $donation->invoice_no,
                'gross_amount' => (int) $donation->total_amount,
            ],
            'customer_details' => [
                'first_name' => $donation->donorDisplayName(),
                'phone' => $donation->normalized_phone ?: $donation->donor_phone,
                'email' => $donation->donor_email ?: 'wakif@alfikririau.org',
            ],
            'item_details' => [
                [
                    'id' => mb_substr((string) ($program?->slug ?? $donation->program_slug), 0, 48),
                    'price' => (int) $donation->total_amount,
                    'quantity' => 1,
                    'name' => $cleanTitle,
                    'category' => ucfirst($donation->akad_type),
                ],
            ],
        ];

        if ($donation->payment_channel_code === 'va_bsi') {
            $payload['payment_type'] = 'bank_transfer';
            $payload['bank_transfer'] = ['bank' => 'bsi'];
        } else {
            $payload['payment_type'] = 'qris';
            $payload['qris'] = ['acquirer' => 'gopay'];
        }

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->withHeaders([
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->timeout(15)
                ->retry(2, 500)
                ->post($endpoint, $payload);

            if (! $response->successful()) {
                Log::error('Midtrans Charge API returned error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                    'invoice' => $donation->invoice_no,
                ]);

                return null;
            }

            $data = $response->json();
            if (! is_array($data)) {
                return null;
            }

            $qrString = isset($data['qr_string']) ? (string) $data['qr_string'] : null;
            $qrImageUrl = null;
            if (isset($data['actions']) && is_array($data['actions'])) {
                foreach ($data['actions'] as $action) {
                    if (isset($action['name'], $action['url']) && $action['name'] === 'generate-qr-code') {
                        $qrImageUrl = (string) $action['url'];
                        break;
                    }
                }
            }

            $vaNumber = null;
            if (isset($data['va_numbers'][0]['va_number'])) {
                $vaNumber = (string) $data['va_numbers'][0]['va_number'];
            }

            return [
                'payment_type' => (string) ($data['payment_type'] ?? 'qris'),
                'qr_string' => $qrString,
                'qr_image_url' => $qrImageUrl,
                'va_number' => $vaNumber,
                'transaction_id' => (string) ($data['transaction_id'] ?? ''),
            ];
        } catch (Throwable $e) {
            Log::error('Exception contacting Midtrans Charge API: '.$e->getMessage(), [
                'invoice' => $donation->invoice_no,
            ]);

            return null;
        }
    }

    /**
     * Verify whether incoming webhook signature key matches the computed SHA512 hash.
     */
    public function verifyNotificationSignature(
        string $orderId,
        string $statusCode,
        string $grossAmount,
        string $signatureKey
    ): bool {
        if (trim($this->serverKey) === '' || trim($signatureKey) === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$this->serverKey);

        return hash_equals($expected, $signatureKey);
    }

    public function getClientKey(): string
    {
        return $this->clientKey ?? '';
    }

    public function getSnapUrl(): string
    {
        return $this->snapUrl ?? 'https://app.sandbox.midtrans.com/snap/snap.js';
    }

    public function isProduction(): bool
    {
        return $this->isProduction;
    }
}

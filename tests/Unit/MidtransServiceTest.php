<?php

use App\Models\Donation;
use App\Services\MidtransService;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

uses(TestCase::class);
test('midtrans service generates valid snap transaction request with qris enabled', function () {
    $serverKey = 'SB-Mid-server-test12345';
    $clientKey = 'SB-Mid-client-test12345';
    $service = new MidtransService($serverKey, $clientKey, false);

    Http::fake([
        'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
            'token' => 'snap-token-mock-abc123',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-mock-abc123',
        ], 201),
    ]);

    $donation = new Donation([
        'invoice_no' => 'AF-2611-999001',
        'public_code' => '01J9AFSNAP01',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Pembangunan Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'H. Ahmad',
        'donor_phone' => '081234567890',
        'normalized_phone' => '081234567890',
        'base_amount' => 150_000,
        'fee_amount' => 0,
        'total_amount' => 150_000,
    ]);

    $result = $service->createSnapTransaction($donation);

    expect($result)->toBeArray()
        ->and($result['token'])->toBe('snap-token-mock-abc123')
        ->and($result['redirect_url'])->toContain('snap-token-mock-abc123');

    Http::assertSent(function ($request) {
        $body = $request->data();

        return $request->url() === 'https://app.sandbox.midtrans.com/snap/v1/transactions'
            && $body['transaction_details']['order_id'] === 'AF-2611-999001'
            && $body['transaction_details']['gross_amount'] === 150000
            && in_array('other_qris', $body['enabled_payments'], true)
            && in_array('bsi_va', $body['enabled_payments'], true)
            && ! in_array('bca_va', $body['enabled_payments'], true)
            && ! in_array('bni_va', $body['enabled_payments'], true)
            && ! in_array('bri_va', $body['enabled_payments'], true)
            && ! in_array('echannel', $body['enabled_payments'], true);
    });
});
test('midtrans service verifies notification signature using sha512 correctly', function () {
    $serverKey = 'SB-Mid-server-secret-99';
    $service = new MidtransService($serverKey);

    $orderId = 'AF-2611-000104';
    $statusCode = '200';
    $grossAmount = '350000.00';
    $validSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

    expect($service->verifyNotificationSignature($orderId, $statusCode, $grossAmount, $validSignature))->toBeTrue();
    expect($service->verifyNotificationSignature($orderId, $statusCode, $grossAmount, 'fake-invalid-signature'))->toBeFalse();
});

test('midtrans service creates charge qris transaction with official qr_string and actions', function () {
    $serverKey = 'SB-Mid-server-test12345';
    $service = new MidtransService($serverKey, 'client-key', false);

    Http::fake([
        'https://api.sandbox.midtrans.com/v2/charge' => Http::response([
            'status_code' => '201',
            'payment_type' => 'qris',
            'qr_string' => '00020101021226620014COM.GO-JEK.WWW',
            'actions' => [
                ['name' => 'generate-qr-code', 'url' => 'https://api.sandbox.midtrans.com/v2/qris/sample/qr-code'],
            ],
        ], 201),
    ]);

    $donation = new Donation([
        'invoice_no' => 'AF-2611-999002',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'H. Ahmad',
        'donor_phone' => '081234567890',
        'normalized_phone' => '081234567890',
        'base_amount' => 50_000,
        'fee_amount' => 0,
        'total_amount' => 50_000,
        'payment_channel_code' => 'qris',
    ]);

    $charge = $service->createChargeTransaction($donation);

    expect($charge)->toBeArray()
        ->and($charge['payment_type'])->toBe('qris')
        ->and($charge['qr_string'])->toBe('00020101021226620014COM.GO-JEK.WWW')
        ->and($charge['qr_image_url'])->toBe('https://api.sandbox.midtrans.com/v2/qris/sample/qr-code');
});

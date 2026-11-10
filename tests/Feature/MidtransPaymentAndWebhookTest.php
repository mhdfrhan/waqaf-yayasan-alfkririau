<?php

use App\Models\Donation;
use App\Models\Program;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('submitting donation creates snap token via midtrans service and saves to database', function () {
    Http::fake([
        'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
            'token' => 'snap-test-token-778899',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-test-token-778899',
        ], 201),
        'https://api.sandbox.midtrans.com/v2/charge' => Http::response([
            'status_code' => '201',
            'payment_type' => 'qris',
            'qr_string' => '00020101021226620014COM.GO-JEK.WWW011993600914371868602610210G7186860260303UKE51440014ID.CO.QRIS.WWW0215AID8808358740670303UKE5204366053033605405250005802ID5909KaryaKita6012TOJO UNA-UNA61059468262395028A12026110814431152U4ksdooZID0703A0163047239',
            'actions' => [
                [
                    'name' => 'generate-qr-code',
                    'url' => 'https://api.sandbox.midtrans.com/v2/qris/test/qr-code',
                ],
            ],
        ], 201),
    ]);

    $response = $this->postJson('/donasi', [
        'programSlug' => 'pembangunan-masjid-green-school',
        'akadType' => 'wakaf',
        'baseAmount' => 250_000,
        'donorName' => 'H. Syamsul Arifin',
        'phone' => '081299887766',
        'paymentChannelCode' => 'qris',
    ]);

    $response->assertCreated();
    $receipt = $response->json('receipt');

    expect($receipt)->toBeArray()
        ->and($receipt['snapToken'])->toBe('snap-test-token-778899')
        ->and($receipt['snapRedirectUrl'])->toContain('snap-test-token-778899')
        ->and($receipt['qrImageUrl'])->toBe('https://api.sandbox.midtrans.com/v2/qris/test/qr-code');

    $donation = Donation::query()->where('invoice_no', $receipt['invoiceNo'])->first();
    expect($donation)->not->toBeNull()
        ->and($donation->snap_token)->toBe('snap-test-token-778899');
});

test('midtrans webhook rejects requests with invalid signature key', function () {
    $response = $this->postJson('/api/webhooks/midtrans', [
        'order_id' => 'AF-2611-000104',
        'status_code' => '200',
        'gross_amount' => '350000.00',
        'signature_key' => 'fake-invalid-signature-hash',
        'transaction_status' => 'settlement',
    ]);

    $response->assertForbidden()
        ->assertJsonPath('status', 'error');
});

test('midtrans webhook settlement updates donation to paid and increments program collected amount atomically', function () {
    $program = Program::query()->where('slug', 'pembangunan-masjid-green-school')->firstOrFail();
    $initialCollected = $program->collected_amount;
    $initialDonors = $program->donor_count;

    $donation = Donation::query()->create([
        'public_code' => '01J9AFSETTLE01',
        'invoice_no' => 'AF-2611-777001',
        'program_id' => $program->id,
        'program_slug' => $program->slug,
        'program_title' => $program->title,
        'akad_type' => 'wakaf',
        'donor_name' => 'H. Bambang Hermanto',
        'donor_phone' => '081277665544',
        'normalized_phone' => '081277665544',
        'base_amount' => 500_000,
        'fee_amount' => 0,
        'total_amount' => 500_000,
        'payment_channel_code' => 'qris',
        'payment_code' => 'QRIS-MID-01',
        'status' => 'pending',
        'source' => 'web',
        'expires_at' => now()->addDay(),
    ]);

    $serverKey = (string) config('services.midtrans.server_key');
    $orderId = $donation->invoice_no;
    $statusCode = '200';
    $grossAmount = '500000.00';
    $validSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

    $response = $this->postJson('/api/webhooks/midtrans', [
        'order_id' => $orderId,
        'status_code' => $statusCode,
        'gross_amount' => $grossAmount,
        'signature_key' => $validSignature,
        'transaction_status' => 'settlement',
        'payment_type' => 'qris',
    ]);

    $response->assertOk()
        ->assertJsonPath('status', 'success');

    $donation->refresh();
    expect($donation->status)->toBe('paid')
        ->and($donation->certificate_code)->toStartWith('SAW/BW-AF/2026/')
        ->and($donation->paid_at)->not->toBeNull();

    $program->refresh();
    expect($program->collected_amount)->toBe($initialCollected + 500_000)
        ->and($program->donor_count)->toBe($initialDonors + 1);

    // Test idempotency: second settlement notification does NOT increment balance again
    $this->postJson('/api/webhooks/midtrans', [
        'order_id' => $orderId,
        'status_code' => $statusCode,
        'gross_amount' => $grossAmount,
        'signature_key' => $validSignature,
        'transaction_status' => 'settlement',
        'payment_type' => 'qris',
    ])->assertOk();

    $program->refresh();
    expect($program->collected_amount)->toBe($initialCollected + 500_000)
        ->and($program->donor_count)->toBe($initialDonors + 1);
});

test('midtrans webhook expire updates donation status to expired', function () {
    $donation = Donation::query()->create([
        'public_code' => '01J9AFEXP01',
        'invoice_no' => 'AF-2611-777002',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Pembangunan Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'Donatur Expired',
        'donor_phone' => '081277665544',
        'normalized_phone' => '081277665544',
        'base_amount' => 100_000,
        'fee_amount' => 0,
        'total_amount' => 100_000,
        'payment_channel_code' => 'va_bsi',
        'payment_code' => 'VA-MID-01',
        'status' => 'pending',
        'source' => 'web',
        'expires_at' => now()->addMinutes(15),
    ]);

    $serverKey = (string) config('services.midtrans.server_key');
    $orderId = $donation->invoice_no;
    $statusCode = '200';
    $grossAmount = '100000.00';
    $validSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

    $this->postJson('/api/webhooks/midtrans', [
        'order_id' => $orderId,
        'status_code' => $statusCode,
        'gross_amount' => $grossAmount,
        'signature_key' => $validSignature,
        'transaction_status' => 'expire',
    ])->assertOk();

    expect($donation->fresh()->status)->toBe('expired');
});

test('midtrans dashboard test notification returns success 200', function () {
    $serverKey = (string) config('services.midtrans.server_key');
    $orderId = 'payment_notif_test_G718686026_d86c3e00-6823-408c-9785-372ec0594743';
    $statusCode = '200';
    $grossAmount = '105000.00';
    $validSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

    $this->postJson('/api/webhooks/midtrans', [
        'order_id' => $orderId,
        'status_code' => $statusCode,
        'gross_amount' => $grossAmount,
        'signature_key' => $validSignature,
        'transaction_status' => 'settlement',
    ])->assertOk()
        ->assertJsonPath('status', 'success');
});

test('midtrans webhook get endpoint returns active status info', function () {
    $this->getJson('/api/webhooks/midtrans')
        ->assertOk()
        ->assertJsonPath('status', 'active');
});

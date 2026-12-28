<?php

use App\Models\AuditLog;
use App\Models\Banner;
use App\Models\ContactMessage;
use App\Models\Disbursement;
use App\Models\Donation;
use App\Models\Program;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

test('public pages serve real database records and attach security headers', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/home')
            ->has('banners', 3)
            ->has('categories', 5)
            ->has('programs', 6)
            ->where('ledger.isMockDataset', false)
        );
});

test('donation creation and contact form sanitize xss payloads and never leak donor phone in public receipt', function () {
    $response = $this->postJson('/donasi', [
        'programSlug' => 'pembangunan-masjid-green-school',
        'akadType' => 'wakaf',
        'baseAmount' => 500_000,
        'donorName' => '<script>alert("xss")</script>H. Budi Santoso',
        'phone' => '+62 812-7788-9900',
        'hideDonorName' => false,
        'onBehalfOf' => '<img src=x onerror=alert(1)>Almarhum H. Hasan',
        'prayer' => 'javascript:alert(1) Semoga menjadi amal jariyah',
        'paymentChannelCode' => 'qris',
        'expiryMinutes' => 15,
    ]);

    $response->assertCreated();
    $receipt = $response->json('receipt');

    expect($receipt)->toBeArray()
        ->and($receipt['donorDisplayName'])->toBe('H. Budi Santoso')
        ->and($receipt['onBehalfOf'])->toBe('Almarhum H. Hasan')
        ->and($receipt['prayer'])->not->toContain('javascript:')
        ->and($receipt)->not->toHaveKey('donor_phone')
        ->and($receipt)->not->toHaveKey('normalized_phone')
        ->and($receipt)->not->toHaveKey('phone');

    $this->postJson('/kontak', [
        'name' => '<b>Ahmad</b><script>evil()</script>',
        'phone' => '08123456789',
        'email' => 'ahmad@example.com',
        'topic' => 'Konsultasi Wakaf',
        'message' => '<script>steal()</script>Saya ingin berkonsultasi mengenai wakaf ruang kelas.',
    ])->assertCreated();

    $contact = ContactMessage::query()->latest('id')->first();
    expect($contact)->not->toBeNull()
        ->and($contact->name)->toBe('Ahmad')
        ->and($contact->message)->toBe('Saya ingin berkonsultasi mengenai wakaf ruang kelas.');
});

test('simulating paid status atomically increments program collected amount and issues certificate code', function () {
    $program = Program::query()->where('slug', 'pembangunan-masjid-green-school')->firstOrFail();
    $initialCollected = $program->collected_amount;
    $initialDonors = $program->donor_count;

    $createRes = $this->postJson('/donasi', [
        'programSlug' => $program->slug,
        'akadType' => 'wakaf',
        'baseAmount' => 1_000_000,
        'donorName' => 'H. Ridwan Kamil',
        'phone' => '081355667788',
        'paymentChannelCode' => 'va_bsi',
    ])->assertCreated();

    $publicCode = $createRes->json('receipt.publicCode');

    // Still pending -> program collected_amount unchanged
    expect($program->fresh()->collected_amount)->toBe($initialCollected);

    // Transition to paid -> increments program collected_amount & donor_count and issues certificate
    $paidRes = $this->patchJson("/donasi/{$publicCode}/status", [
        'status' => 'paid',
    ])->assertOk();

    expect($paidRes->json('receipt.status'))->toBe('paid')
        ->and($paidRes->json('receipt.certificateCode'))->toStartWith('SAW/BW-AF/2026/')
        ->and($program->fresh()->collected_amount)->toBe($initialCollected + 1_000_000)
        ->and($program->fresh()->donor_count)->toBe($initialDonors + 1);

    // Test transition for infaq akad receives SAI/UPZ-AF/ certificate prefix
    $infaqCreate = $this->postJson('/donasi', [
        'programSlug' => $program->slug,
        'akadType' => 'infaq',
        'baseAmount' => 50_000,
        'donorName' => 'Hamba Allah',
        'phone' => '081233445566',
        'paymentChannelCode' => 'qris',
    ])->assertCreated();

    $infaqCode = $infaqCreate->json('receipt.publicCode');
    $infaqPaid = $this->patchJson("/donasi/{$infaqCode}/status", [
        'status' => 'paid',
    ])->assertOk();

    expect($infaqPaid->json('receipt.status'))->toBe('paid')
        ->and($infaqPaid->json('receipt.certificateCode'))->toStartWith('SAI/UPZ-AF/2026/');
});

test('donation lookup requires matching invoice and normalized whatsapp phone', function () {
    // Uses seeded AF-2611-000104 (081234567890) from DatabaseSeeder

    // Valid combination
    $this->postJson('/cek-donasi', [
        'invoiceNo' => 'AF-2611-000104',
        'phone' => '+62 812-3456-7890',
    ])->assertOk()
        ->assertJsonPath('redirectUrl', '/donasi/01J9AFDEMO01');

    // Wrong phone number -> rejected with 422 neutral message
    $this->postJson('/cek-donasi', [
        'invoiceNo' => 'AF-2611-000104',
        'phone' => '081200000000',
    ])->assertStatus(422);
});

test('auditor is strictly blocked from all write mutations across admin modules', function () {
    $auditor = User::factory()->auditor()->create();

    $this->actingAs($auditor)
        ->postJson('/admin/program', [
            'title' => 'Program Uji Auditor',
            'categorySlug' => 'mendesak',
            'akadType' => 'wakaf',
        ])
        ->assertForbidden();

    $donation = Donation::query()->create([
        'public_code' => '01J9AFAUDIT01',
        'invoice_no' => 'AF-2611-999991',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Pembangunan Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'Donatur Test',
        'donor_phone' => '081234567890',
        'normalized_phone' => '081234567890',
        'base_amount' => 100_000,
        'fee_amount' => 0,
        'total_amount' => 100_000,
        'payment_channel_code' => 'va_bsi',
        'payment_code' => 'VA-TEST-01',
        'status' => 'pending',
        'source' => 'web',
        'expires_at' => now()->addDay(),
    ]);

    $this->actingAs($auditor)
        ->patchJson("/admin/donasi/{$donation->public_code}/status", [
            'status' => 'paid',
        ])
        ->assertForbidden();

    $this->actingAs($auditor)
        ->postJson('/admin/penyaluran', [
            'programSlug' => 'pembangunan-masjid-green-school',
            'akadType' => 'wakaf',
            'amount' => 10_000_000,
            'documentCode' => 'BAST-TEST',
            'usageNote' => 'Uji coba',
        ])
        ->assertForbidden();
});

test('admin keuangan can record disbursement with proof photos and is blocked if amount exceeds fund balance', function () {
    $financeAdmin = User::factory()->adminKeuangan()->create();

    // Create a verified paid donation to fund the wakaf balance
    Donation::query()->create([
        'public_code' => '01J9AFFUND01',
        'invoice_no' => 'AF-2611-999992',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Pembangunan Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'Wakif Dana Awal',
        'donor_phone' => '081234567890',
        'normalized_phone' => '081234567890',
        'base_amount' => 50_000_000,
        'fee_amount' => 0,
        'total_amount' => 50_000_000,
        'payment_channel_code' => 'va_bsi',
        'payment_code' => 'VA-TEST-02',
        'status' => 'paid',
        'source' => 'web',
        'paid_at' => now(),
        'expires_at' => now()->addDay(),
    ]);
    // Exceeding available balance (e.g. 99 billion) -> rejected with 422
    $this->actingAs($financeAdmin)
        ->postJson('/admin/penyaluran', [
            'programSlug' => 'pembangunan-masjid-green-school',
            'akadType' => 'wakaf',
            'beneficiaryUnit' => 'Kampus Al-Fikri',
            'dateLabel' => '15 Mei 2025',
            'documentCode' => 'BAST-OVER-99',
            'amount' => 99_000_000_000,
            'usageNote' => 'Melebihi saldo kas wakaf',
        ])
        ->assertStatus(422);

    // Valid disbursement with proof images -> saved to DB and recorded in AuditLog
    $res = $this->actingAs($financeAdmin)
        ->postJson('/admin/penyaluran', [
            'programSlug' => 'pembangunan-masjid-green-school',
            'akadType' => 'wakaf',
            'beneficiaryUnit' => 'Kampus Terpadu Al-Fikri',
            'dateLabel' => '15 Mei 2025',
            'documentCode' => 'BAST-WKF/AF/2025/05-99',
            'amount' => 15_000_000,
            'usageNote' => 'Pengadaan 150 sak semen tambahan ruang kelas.',
            'proofImages' => [
                [
                    'id' => 'prf-test-1',
                    'url' => '/assets/logo.webp',
                    'caption' => 'Bukti serah terima semen di lapangan',
                ],
                [
                    'id' => 'prf-test-2',
                    'url' => 'javascript:alert(1)',
                    'caption' => '<script>evil()</script>Nota pembelian material',
                ],
            ],
        ])
        ->assertCreated();

    $disbursement = Disbursement::query()->where('document_code', 'BAST-WKF/AF/2025/05-99')->with('proofs')->first();
    expect($disbursement)->not->toBeNull()
        ->and($disbursement->proofs)->toHaveCount(2)
        ->and($disbursement->proofs[1]->caption)->toBe('Nota pembelian material')
        ->and($disbursement->proofs[1]->url)->not->toContain('javascript:');

    expect(AuditLog::query()->where('action', 'like', '%BAST-WKF/AF/2025/05-99%')->exists())->toBeTrue();
});

test('super admin can manage programs, cms banners with url sanitization, and cannot delete last super admin', function () {
    $superAdmin = User::query()->where('role', 'super_admin')->firstOrFail();

    // Create program with packages
    $progRes = $this->actingAs($superAdmin)
        ->postJson('/admin/program', [
            'title' => 'Wakaf Perpustakaan Digital SMAIT Al-Fikri',
            'categorySlug' => 'infrastruktur-green-school',
            'akadType' => 'wakaf',
            'beneficiaryUnit' => 'SMAIT Al-Fikri Pekanbaru',
            'targetAmount' => 180_000_000,
            'daysRemaining' => 45,
            'status' => 'active',
            'isUrgent' => true,
            'summary' => 'Pengadaan koleksi buku referensi Islam dan perangkat perpustakaan digital.',
            'packages' => [
                ['label' => 'Paket 10 Buku Referensi', 'amount' => 500_000, 'unitLabel' => 'paket'],
            ],
        ])
        ->assertCreated();

    $createdCode = $progRes->json('program.id');
    expect(Program::query()->where('code', $createdCode)->exists())->toBeTrue();

    // Banner creation sanitizes javascript: linkUrl
    $this->actingAs($superAdmin)
        ->postJson('/admin/cms/banners', [
            'imageUrl' => '/assets/banners/banner-wakaf-sarana.svg',
            'imageAlt' => '<script>bad()</script>Banner Perpustakaan Digital',
            'linkUrl' => 'javascript:alert(document.cookie)',
        ])
        ->assertOk();

    $banner = Banner::query()->latest('id')->firstOrFail();
    expect($banner->image_alt)->toBe('Banner Perpustakaan Digital')
        ->and($banner->link_url)->toBe('/program');

    // Cannot delete the only super_admin
    $this->actingAs($superAdmin)
        ->deleteJson("/admin/pengguna/usr-{$superAdmin->id}")
        ->assertStatus(422);
});

test('donor cannot hijack another users linked donation invoice via link-donation endpoint', function () {
    $otherDonor = User::factory()->wakif()->create();
    $attackerDonor = User::factory()->wakif()->create();

    $donation = Donation::query()->where('public_code', '01J9AFDEMO01')->firstOrFail();
    $donation->update(['user_id' => $otherDonor->id]);

    $this->actingAs($attackerDonor)
        ->postJson('/dashboard/link-donation', [
            'invoiceNo' => $donation->invoice_no,
        ])
        ->assertForbidden();
});

test('donor must verify phone or email to link guest donation invoice', function () {
    $donor = User::factory()->wakif()->create([
        'phone' => '081299990000',
        'email' => 'wakif.asli@example.com',
    ]);

    $guestDonation = Donation::query()->create([
        'public_code' => '01JGUESTTEST01',
        'invoice_no' => 'AF-2611-GUEST01',
        'program_slug' => 'pembangunan-masjid-green-school',
        'program_title' => 'Pembangunan Masjid Green School',
        'akad_type' => 'wakaf',
        'donor_name' => 'H. Fulan',
        'donor_phone' => '081377778888',
        'normalized_phone' => '081377778888',
        'donor_email' => 'fulan@example.com',
        'base_amount' => 100_000,
        'fee_amount' => 0,
        'total_amount' => 100_000,
        'payment_channel_code' => 'qris',
        'payment_code' => 'QRIS-TEST-123',
        'status' => 'paid',
        'expires_at' => now()->addDay(),
        'source' => 'web_portal',
        'user_id' => null,
    ]);

    // Attempting to link with wrong phone fails
    $this->actingAs($donor)
        ->postJson('/dashboard/link-donation', [
            'invoiceNo' => $guestDonation->invoice_no,
            'phone' => '089900001111',
        ])
        ->assertStatus(422)
        ->assertJsonFragment([
            'message' => 'Nomor WhatsApp atau Email tidak sesuai dengan data donasi pada invoice ini. Masukkan nomor WhatsApp yang digunakan saat berdonasi.',
        ]);

    expect($guestDonation->fresh()->user_id)->toBeNull();

    // Linking with matching donation phone succeeds
    $this->actingAs($donor)
        ->postJson('/dashboard/link-donation', [
            'invoiceNo' => $guestDonation->invoice_no,
            'phone' => '0813-7777-8888',
        ])
        ->assertOk()
        ->assertJsonPath('receipt.publicCode', '01JGUESTTEST01');

    expect($guestDonation->fresh()->user_id)->toBe($donor->id);
});

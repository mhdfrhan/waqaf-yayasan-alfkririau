<?php

use Inertia\Testing\AssertableInertia as Assert;

test('public waqaf pages return ok and render expected inertia components', function (string $uri, string $component) {
    $response = $this->get($uri);

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    'beranda publik' => ['/', 'public/home'],
    'onboarding wakif' => ['/onboarding', 'public/onboarding'],
    'katalog program' => ['/program', 'public/programs/index'],
    'detail program' => ['/program/pembangunan-masjid-green-school', 'public/programs/show'],
    'status donasi' => ['/donasi/01J9AFDEMO01', 'public/donation/status'],
    'cek donasi' => ['/cek-donasi', 'public/donation/lookup'],
    'aktivitas donasi' => ['/aktivitas', 'public/activity'],
    'transparansi dana' => ['/transparansi', 'public/transparency'],
    'tentang yayasan' => ['/tentang', 'public/about'],
    'kontak kami' => ['/kontak', 'public/contact'],
    'tanya jawab' => ['/tanya-jawab', 'public/faq'],
    'syarat ketentuan' => ['/syarat-ketentuan', 'public/terms'],
    'kebijakan privasi' => ['/kebijakan-privasi', 'public/privacy'],
]);

test('named public routes resolve properly', function () {
    expect(route('home', absolute: false))->toBe('/')
        ->and(route('onboarding', absolute: false))->toBe('/onboarding')
        ->and(route('programs.index', absolute: false))->toBe('/program')
        ->and(route('programs.show', ['slug' => 'pembangunan-masjid-green-school'], absolute: false))->toBe('/program/pembangunan-masjid-green-school')
        ->and(route('donations.status', ['code' => '01J9AFDEMO01'], absolute: false))->toBe('/donasi/01J9AFDEMO01')
        ->and(route('donations.lookup', absolute: false))->toBe('/cek-donasi')
        ->and(route('donations.activity', absolute: false))->toBe('/aktivitas')
        ->and(route('transparency', absolute: false))->toBe('/transparansi')
        ->and(route('about', absolute: false))->toBe('/tentang')
        ->and(route('contact', absolute: false))->toBe('/kontak')
        ->and(route('faq', absolute: false))->toBe('/tanya-jawab')
        ->and(route('terms', absolute: false))->toBe('/syarat-ketentuan')
        ->and(route('privacy', absolute: false))->toBe('/kebijakan-privasi');
});

test('public pages expose pwa manifest and service worker assets', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('<link rel="manifest" href="/manifest.webmanifest">', escape: false)
        ->assertSee('<meta name="theme-color" content="#286119">', escape: false);

    expect(file_exists(public_path('manifest.webmanifest')))->toBeTrue()
        ->and(file_exists(public_path('sw.js')))->toBeTrue()
        ->and(file_exists(public_path('offline.html')))->toBeTrue();

    $manifest = json_decode((string) file_get_contents(public_path('manifest.webmanifest')), true);

    expect($manifest)->toBeArray()
        ->and($manifest['short_name'] ?? null)->toBe('Wakaf Al-Fikri')
        ->and($manifest['display'] ?? null)->toBe('standalone');
});

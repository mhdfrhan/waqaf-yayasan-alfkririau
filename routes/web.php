<?php

use App\Http\Controllers\Admin\AdminPanelController;
use App\Http\Controllers\Api\MidtransWebhookController;
use App\Http\Controllers\Auth\DemoLoginController;
use App\Http\Controllers\DonationController;
use App\Http\Controllers\DonorDashboardController;
use App\Http\Controllers\PublicWaqafController;
use Illuminate\Support\Facades\Route;

// Public Waqaf & Infaq Pages
Route::get('/', [PublicWaqafController::class, 'home'])->name('home');
Route::get('/onboarding', [PublicWaqafController::class, 'onboarding'])->name('onboarding');
Route::get('/program', [PublicWaqafController::class, 'programIndex'])->name('programs.index');
Route::get('/program/{slug}', [PublicWaqafController::class, 'programShow'])->name('programs.show');

// Donation Creation, Status, Simulation & Privacy-Safe Lookup
Route::post('/donasi', [DonationController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('donations.store');
Route::get('/donasi/{code}', [DonationController::class, 'status'])->name('donations.status');
Route::get('/donasi/{code}/check-status', [DonationController::class, 'checkStatus'])->name('donations.check-status');
Route::patch('/donasi/{code}/status', [DonationController::class, 'simulateStatus'])
    ->middleware('throttle:30,1')
    ->name('donations.simulate-status');
Route::get('/cek-donasi', [DonationController::class, 'lookup'])->name('donations.lookup');
Route::post('/cek-donasi', [DonationController::class, 'verifyLookup'])
    ->middleware('throttle:20,1')
    ->name('donations.verify-lookup');

// Midtrans Webhook Notification
Route::get('/api/webhooks/midtrans', [MidtransWebhookController::class, 'info'])->name('api.webhooks.midtrans.info');
Route::post('/api/webhooks/midtrans', [MidtransWebhookController::class, 'handle'])->name('api.webhooks.midtrans');

// Public Activity, Transparency, About, Contact, FAQ & Legal Pages
Route::get('/aktivitas', [PublicWaqafController::class, 'activity'])->name('donations.activity');
Route::get('/transparansi', [PublicWaqafController::class, 'transparency'])->name('transparency');
Route::get('/tentang', [PublicWaqafController::class, 'about'])->name('about');
Route::get('/kontak', [PublicWaqafController::class, 'contact'])->name('contact');
Route::post('/kontak', [PublicWaqafController::class, 'storeContact'])
    ->middleware('throttle:15,1')
    ->name('contact.store');
Route::get('/tanya-jawab', [PublicWaqafController::class, 'faq'])->name('faq');
Route::get('/syarat-ketentuan', [PublicWaqafController::class, 'terms'])->name('terms');
Route::get('/kebijakan-privasi', [PublicWaqafController::class, 'privacy'])->name('privacy');

// One-Click Demo Role Authentication
Route::post('/auth/demo-login', [DemoLoginController::class, 'store'])
    ->middleware('throttle:30,1')
    ->name('auth.demo-login');

// Role-Protected Admin Panel Suite (/admin/*)
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminPanelController::class, 'dashboard'])
        ->middleware('role:module,dashboard')
        ->name('dashboard');

    // Module: Programs, Packages & News Updates
    Route::middleware('role:module,programs')->group(function () {
        Route::get('/program', [AdminPanelController::class, 'programs'])->name('programs');
        Route::post('/program', [AdminPanelController::class, 'storeProgram'])->name('programs.store');
        Route::put('/program/{code}', [AdminPanelController::class, 'updateProgram'])->name('programs.update');
        Route::post('/program/{code}/duplicate', [AdminPanelController::class, 'duplicateProgram'])->name('programs.duplicate');
        Route::delete('/program/{code}', [AdminPanelController::class, 'destroyProgram'])->name('programs.destroy');
        Route::post('/program/{code}/updates', [AdminPanelController::class, 'storeProgramUpdate'])->name('programs.updates.store');
        Route::put('/program/{code}/updates/{updateCode}', [AdminPanelController::class, 'updateProgramUpdate'])->name('programs.updates.update');
        Route::delete('/program/{code}/updates/{updateCode}', [AdminPanelController::class, 'destroyProgramUpdate'])->name('programs.updates.destroy');
    });

    // Module: Donations, Verification & Offline Entries
    Route::middleware('role:module,donations')->group(function () {
        Route::get('/donasi', [AdminPanelController::class, 'donations'])->name('donations');
        Route::post('/donasi', [AdminPanelController::class, 'storeDonation'])->name('donations.store');
        Route::put('/donasi/{publicCode}', [AdminPanelController::class, 'updateDonation'])->name('donations.update');
        Route::patch('/donasi/{publicCode}/status', [AdminPanelController::class, 'updateDonationStatus'])->name('donations.status');
        Route::delete('/donasi/{publicCode}', [AdminPanelController::class, 'destroyDonation'])->name('donations.destroy');
    });

    // Module: Fund Distributions & Proof Images (BAST/LPJ)
    Route::middleware('role:module,distributions')->group(function () {
        Route::get('/penyaluran', [AdminPanelController::class, 'distributions'])->name('distributions');
        Route::post('/penyaluran', [AdminPanelController::class, 'storeDisbursement'])->name('distributions.store');
        Route::put('/penyaluran/{code}', [AdminPanelController::class, 'updateDisbursement'])->name('distributions.update');
        Route::delete('/penyaluran/{code}', [AdminPanelController::class, 'destroyDisbursement'])->name('distributions.destroy');
    });

    // Module: CMS Banners & FAQs
    Route::middleware('role:module,cms')->group(function () {
        Route::get('/cms', [AdminPanelController::class, 'cms'])->name('cms');
        Route::post('/cms/banners', [AdminPanelController::class, 'storeBanner'])->name('cms.banners.store');
        Route::put('/cms/banners/{code}', [AdminPanelController::class, 'updateBanner'])->name('cms.banners.update');
        Route::delete('/cms/banners/{code}', [AdminPanelController::class, 'destroyBanner'])->name('cms.banners.destroy');
        Route::post('/cms/faqs', [AdminPanelController::class, 'storeFaq'])->name('cms.faqs.store');
        Route::put('/cms/faqs/{code}', [AdminPanelController::class, 'updateFaq'])->name('cms.faqs.update');
        Route::delete('/cms/faqs/{code}', [AdminPanelController::class, 'destroyFaq'])->name('cms.faqs.destroy');
    });

    // Module: Admin Users & Audit Log
    Route::middleware('role:module,users')->group(function () {
        Route::get('/pengguna', [AdminPanelController::class, 'users'])->name('users');
        Route::post('/pengguna', [AdminPanelController::class, 'storeUser'])->name('users.store');
        Route::put('/pengguna/{id}', [AdminPanelController::class, 'updateUser'])->name('users.update');
        Route::delete('/pengguna/{id}', [AdminPanelController::class, 'destroyUser'])->name('users.destroy');
    });

    // Module: Foundation Settings & Official Bank Accounts
    Route::middleware('role:module,settings')->group(function () {
        Route::get('/pengaturan', [AdminPanelController::class, 'settings'])->name('settings');
        Route::put('/pengaturan', [AdminPanelController::class, 'updateSettings'])->name('settings.update');
        Route::post('/pengaturan/banks', [AdminPanelController::class, 'storeBank'])->name('settings.banks.store');
        Route::put('/pengaturan/banks/{code}', [AdminPanelController::class, 'updateBank'])->name('settings.banks.update');
        Route::delete('/pengaturan/banks/{code}', [AdminPanelController::class, 'destroyBank'])->name('settings.banks.destroy');
    });
});

// Authenticated Donor Portfolio Dashboard
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DonorDashboardController::class, 'index'])->name('dashboard');
    Route::post('dashboard/link-donation', [DonorDashboardController::class, 'linkGuestDonation'])->name('dashboard.link-donation');
});

require __DIR__.'/settings.php';

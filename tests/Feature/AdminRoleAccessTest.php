<?php

use App\Enums\UserRole;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('demo login endpoint logs in each role and redirects to appropriate dashboard', function (UserRole $role, string $expectedRedirect) {
    $response = $this->post(route('auth.demo-login'), [
        'role' => $role->value,
    ]);

    $response->assertRedirect($expectedRedirect);
    $this->assertAuthenticated();
    expect(auth()->user()->resolvedRole())->toBe($role);
})->with([
    'super admin' => [UserRole::SuperAdmin, '/admin'],
    'admin keuangan' => [UserRole::AdminKeuangan, '/admin'],
    'admin konten' => [UserRole::AdminKonten, '/admin'],
    'auditor' => [UserRole::Auditor, '/admin'],
    'wakif' => [UserRole::Wakif, '/dashboard'],
]);

test('super admin can access all 7 admin modules', function (string $uri, string $component) {
    $user = User::factory()->superAdmin()->create();

    $this->actingAs($user)
        ->get($uri)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    'dashboard' => ['/admin', 'admin/dashboard'],
    'programs' => ['/admin/program', 'admin/programs'],
    'donations' => ['/admin/donasi', 'admin/donations'],
    'distributions' => ['/admin/penyaluran', 'admin/distributions'],
    'cms' => ['/admin/cms', 'admin/cms'],
    'users' => ['/admin/pengguna', 'admin/users'],
    'settings' => ['/admin/pengaturan', 'admin/settings'],
]);

test('admin keuangan can only access finance modules and is forbidden from cms or users', function () {
    $user = User::factory()->adminKeuangan()->create();

    $this->actingAs($user)->get('/admin')->assertOk();
    $this->actingAs($user)->get('/admin/donasi')->assertOk();
    $this->actingAs($user)->get('/admin/penyaluran')->assertOk();

    $this->actingAs($user)->get('/admin/program')->assertForbidden();
    $this->actingAs($user)->get('/admin/cms')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengguna')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengaturan')->assertForbidden();
});

test('admin konten can only access program and cms modules and is forbidden from finance', function () {
    $user = User::factory()->adminKonten()->create();

    $this->actingAs($user)->get('/admin')->assertOk();
    $this->actingAs($user)->get('/admin/program')->assertOk();
    $this->actingAs($user)->get('/admin/cms')->assertOk();

    $this->actingAs($user)->get('/admin/donasi')->assertForbidden();
    $this->actingAs($user)->get('/admin/penyaluran')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengguna')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengaturan')->assertForbidden();
});

test('auditor has read-only access to audit modules and is forbidden from settings', function () {
    $user = User::factory()->auditor()->create();

    $this->actingAs($user)
        ->get('/admin')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.role', 'auditor')
            ->where('auth.user.is_read_only', true)
        );

    $this->actingAs($user)->get('/admin/program')->assertOk();
    $this->actingAs($user)->get('/admin/donasi')->assertOk();
    $this->actingAs($user)->get('/admin/penyaluran')->assertOk();
    $this->actingAs($user)->get('/admin/pengguna')->assertOk();

    $this->actingAs($user)->get('/admin/cms')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengaturan')->assertForbidden();
});

test('wakif donor can access donor dashboard but receives 403 on admin panel', function () {
    $user = User::factory()->wakif()->create();

    $this->actingAs($user)->get('/dashboard')->assertOk();
    $this->actingAs($user)->get('/admin')->assertForbidden();
});

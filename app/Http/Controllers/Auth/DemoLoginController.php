<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Enum;

class DemoLoginController extends Controller
{
    /**
     * Log in instantly using one of the pre-configured Yayasan Al-Fikri Riau demo role accounts.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', new Enum(UserRole::class)],
        ]);

        $role = UserRole::from($validated['role']);
        $demoMeta = collect(UserRole::demoAccounts())->firstWhere('role', $role->value);

        $email = $demoMeta['email'] ?? ($role->value.'@alfikririau.sch.id');
        $name = $demoMeta['name'] ?? $role->label();

        $user = User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'role' => $role,
                'phone' => '0761863587',
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->to($role->defaultHomeRoute());
    }
}

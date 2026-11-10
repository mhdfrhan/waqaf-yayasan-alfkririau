<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database with all 5 Yayasan Al-Fikri Riau roles.
     */
    public function run(): void
    {
        foreach (UserRole::demoAccounts() as $demo) {
            User::query()->updateOrCreate(
                ['email' => $demo['email']],
                [
                    'name' => $demo['name'],
                    'role' => UserRole::from($demo['role']),
                    'phone' => '0761863587',
                    'is_active' => true,
                    'email_verified_at' => now(),
                    'password' => Hash::make('password'),
                ],
            );
        }

        $this->call(WaqafDomainSeeder::class);
    }
}

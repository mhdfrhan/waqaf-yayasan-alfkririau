<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case AdminKeuangan = 'admin_keuangan';
    case AdminKonten = 'admin_konten';
    case Auditor = 'auditor';
    case Wakif = 'wakif';

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super Admin',
            self::AdminKeuangan => 'Admin Keuangan',
            self::AdminKonten => 'Admin Konten',
            self::Auditor => 'Auditor (Pengawas)',
            self::Wakif => 'Wakif / Donatur',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Akses penuh seluruh modul, pengguna, peran, pengaturan lembaga & audit log.',
            self::AdminKeuangan => 'Verifikasi donasi, input donasi offline, refund, penyaluran dana & buku besar.',
            self::AdminKonten => 'Kelola program wakaf/infaq, paket nominal, kabar penyaluran, banner & FAQ.',
            self::Auditor => 'Akses baca (read-only) seluruh laporan keuangan, penyaluran, dan audit log.',
            self::Wakif => 'Dashboard donatur, riwayat wakaf & infaq pribadi, serta unduh sertifikat.',
        };
    }

    public function canAccessAdminPanel(): bool
    {
        return match ($this) {
            self::SuperAdmin, self::AdminKeuangan, self::AdminKonten, self::Auditor => true,
            self::Wakif => false,
        };
    }

    public function isReadOnly(): bool
    {
        return $this === self::Auditor;
    }

    /**
     * @return list<string>
     */
    public function allowedAdminModules(): array
    {
        return match ($this) {
            self::SuperAdmin => [
                'dashboard',
                'programs',
                'donations',
                'distributions',
                'cms',
                'users',
                'settings',
            ],
            self::AdminKeuangan => [
                'dashboard',
                'donations',
                'distributions',
            ],
            self::AdminKonten => [
                'dashboard',
                'programs',
                'cms',
            ],
            self::Auditor => [
                'dashboard',
                'programs',
                'donations',
                'distributions',
                'users',
            ],
            self::Wakif => [],
        };
    }

    public function canAccessModule(string $module): bool
    {
        return in_array($module, $this->allowedAdminModules(), true);
    }

    public function defaultHomeRoute(): string
    {
        return $this->canAccessAdminPanel() ? '/admin' : '/dashboard';
    }

    /**
     * @return list<array{role: string, label: string, name: string, email: string, description: string, target_url: string}>
     */
    public static function demoAccounts(): array
    {
        return [
            [
                'role' => self::SuperAdmin->value,
                'label' => self::SuperAdmin->label(),
                'name' => 'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
                'email' => 'superadmin@alfikririau.sch.id',
                'description' => self::SuperAdmin->description(),
                'target_url' => '/admin',
            ],
            [
                'role' => self::AdminKeuangan->value,
                'label' => self::AdminKeuangan->label(),
                'name' => 'Bendahara Badan Wakaf Al-Fikri',
                'email' => 'keuangan@alfikririau.sch.id',
                'description' => self::AdminKeuangan->description(),
                'target_url' => '/admin',
            ],
            [
                'role' => self::AdminKonten->value,
                'label' => self::AdminKonten->label(),
                'name' => 'Tim Program & Humas Al-Fikri',
                'email' => 'konten@alfikririau.sch.id',
                'description' => self::AdminKonten->description(),
                'target_url' => '/admin',
            ],
            [
                'role' => self::Auditor->value,
                'label' => self::Auditor->label(),
                'name' => 'Dewan Pengawas Yayasan Al-Fikri',
                'email' => 'auditor@alfikririau.sch.id',
                'description' => self::Auditor->description(),
                'target_url' => '/admin',
            ],
            [
                'role' => self::Wakif->value,
                'label' => self::Wakif->label(),
                'name' => 'H. Ahmad Fauzi (Wakif)',
                'email' => 'wakif@alfikririau.sch.id',
                'description' => self::Wakif->description(),
                'target_url' => '/dashboard',
            ],
        ];
    }
}

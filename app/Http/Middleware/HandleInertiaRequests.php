<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $role = $user?->resolvedRole();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    ...$user->toArray(),
                    'role' => $role?->value ?? UserRole::Wakif->value,
                    'role_label' => $role?->label() ?? UserRole::Wakif->label(),
                    'can_access_admin' => $user->canAccessAdminPanel(),
                    'is_read_only' => $user->isReadOnly(),
                    'allowed_modules' => $role?->allowedAdminModules() ?? [],
                ] : null,
                'role' => $role?->value,
                'role_label' => $role?->label(),
                'can_access_admin' => $user?->canAccessAdminPanel() ?? false,
                'is_read_only' => $user?->isReadOnly() ?? false,
                'allowed_modules' => $role?->allowedAdminModules() ?? [],
                'demo_accounts' => UserRole::demoAccounts(),
            ],
            'demo_accounts' => UserRole::demoAccounts(),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}

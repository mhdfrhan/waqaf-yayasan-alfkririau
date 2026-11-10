<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $scope = 'admin', ?string $module = null): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->guest(route('login'));
        }

        if ($scope === 'admin' && ! $user->canAccessAdminPanel()) {
            abort(403, 'Akses ditolak. Akun Anda tidak memiliki izin pengurus untuk mengakses Panel Admin.');
        }

        if ($scope === 'module' && $module !== null && ! $user->canAccessModule($module)) {
            abort(403, 'Akses ditolak. Peran Anda ('.$user->resolvedRole()->label().') tidak memiliki izin untuk membuka modul ini.');
        }

        if ($user->isReadOnly() && ! $request->isMethodSafe()) {
            abort(403, 'Akses ditolak. Peran Auditor (Pengawas) hanya memiliki akses baca (read-only) dan tidak diizinkan mengubah data.');
        }

        return $next($request);
    }
}

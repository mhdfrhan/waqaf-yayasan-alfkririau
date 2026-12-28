export interface AdminApiResponse<T = unknown> {
    ok: boolean;
    status: number;
    data: T | null;
    message?: string;
    errors?: Record<string, string[]>;
}

export function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(
        new RegExp('(^|;\\s*)(XSRF-TOKEN)=([^;]*)'),
    );
    return match ? decodeURIComponent(match[3]) : '';
}

export async function sendAdminJson<T = unknown>(
    url: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST',
    payload?: Record<string, unknown>,
): Promise<AdminApiResponse<T>> {
    try {
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': getXsrfToken(),
            },
            body: payload ? JSON.stringify(payload) : undefined,
        });

        let json: any = null;
        try {
            json = await response.json();
        } catch {
            json = null;
        }

        if (!response.ok) {
            let message = 'Terjadi kesalahan pada sistem server.';
            let errors: Record<string, string[]> | undefined;

            if (json && typeof json === 'object') {
                if (typeof json.message === 'string' && json.message.trim()) {
                    message = json.message;
                }
                if (json.errors && typeof json.errors === 'object') {
                    errors = json.errors as Record<string, string[]>;
                    const firstField = Object.keys(errors)[0];
                    if (firstField && errors[firstField]?.length) {
                        message = errors[firstField][0];
                    }
                }
            } else {
                if (response.status === 403) {
                    message =
                        'Anda tidak memiliki hak akses untuk tindakan ini.';
                } else if (response.status === 404) {
                    message = 'Data yang diminta tidak ditemukan.';
                } else if (response.status >= 500) {
                    message =
                        'Server mengalami gangguan internal. Silakan coba beberapa saat lagi.';
                }
            }

            return {
                ok: false,
                status: response.status,
                data: null,
                message,
                errors,
            };
        }

        return {
            ok: true,
            status: response.status,
            data: json as T,
            message: json?.message,
        };
    } catch {
        return {
            ok: false,
            status: 0,
            data: null,
            message: 'Gagal terhubung ke server. Periksa koneksi internet Anda.',
        };
    }
}

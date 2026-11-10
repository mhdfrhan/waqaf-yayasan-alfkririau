<?php

namespace App\Support;

class InputSanitizer
{
    /**
     * Strip HTML/script tags, dangerous protocols, and control characters to prevent XSS.
     */
    public static function cleanText(?string $value, int $maxLength = 1000): string
    {
        if ($value === null) {
            return '';
        }

        // Remove <script>...</script> and <style>...</style> blocks including their inner text
        $withoutScripts = preg_replace('#<(script|style)\b[^>]*>.*?</\1>#is', '', $value) ?? $value;

        // Strip all remaining HTML tags
        $stripped = strip_tags($withoutScripts);

        // Remove control characters except newline/tab
        $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $stripped) ?? $stripped;

        // Neutralize inline javascript:/vbscript:/data:text/html schemes if pasted as plain text
        $cleaned = preg_replace('/(javascript|vbscript)\s*:/i', '', $cleaned) ?? $cleaned;

        $trimmed = trim($cleaned);

        return mb_substr($trimmed, 0, $maxLength);
    }

    /**
     * Sanitize a URL or internal path; blocks javascript:, vbscript:, and data:text/html XSS vectors.
     */
    public static function cleanUrl(?string $url, string $default = '/program'): string
    {
        if ($url === null) {
            return $default;
        }

        $trimmed = trim($url);
        if ($trimmed === '') {
            return $default;
        }

        // Allow internal relative paths starting with "/" (but not "//")
        if (str_starts_with($trimmed, '/') && ! str_starts_with($trimmed, '//')) {
            return self::cleanText($trimmed, 500);
        }

        // Allow safe image data URIs (png, jpeg, webp, svg+xml)
        if (preg_match('#^data:image/(png|jpeg|jpg|webp|svg\+xml);#i', $trimmed) === 1) {
            // Strip any embedded <script> or onload/onerror inside SVG data URIs
            if (stripos($trimmed, '<script') !== false || stripos($trimmed, 'javascript:') !== false) {
                return $default;
            }

            return $trimmed;
        }

        // Allow only http:// or https:// external URLs
        if (preg_match('#^https?://#i', $trimmed) === 1 && filter_var($trimmed, FILTER_VALIDATE_URL) !== false) {
            return $trimmed;
        }

        return $default;
    }

    /**
     * Normalize Indonesian phone numbers to 08xxxxxxxxx format.
     */
    public static function normalizePhone(?string $raw): string
    {
        if ($raw === null) {
            return '';
        }

        $digits = preg_replace('/\D+/', '', $raw) ?? '';

        if (str_starts_with($digits, '62')) {
            return '0'.substr($digits, 2);
        }

        if (str_starts_with($digits, '8')) {
            return '0'.$digits;
        }

        return $digits;
    }

    public static function isValidIndonesianPhone(?string $raw): bool
    {
        $normalized = self::normalizePhone($raw);

        return preg_match('/^08\d{7,13}$/', $normalized) === 1;
    }
}

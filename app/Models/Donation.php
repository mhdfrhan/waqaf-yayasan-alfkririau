<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Donation extends Model
{
    protected $fillable = [
        'public_code',
        'invoice_no',
        'program_id',
        'user_id',
        'program_slug',
        'program_title',
        'akad_type',
        'donor_name',
        'donor_phone',
        'normalized_phone',
        'donor_email',
        'is_anonymous',
        'on_behalf_of',
        'prayer',
        'base_amount',
        'fee_amount',
        'total_amount',
        'fee_covered_by_donor',
        'payment_channel_code',
        'payment_code',
        'qr_image_url',
        'snap_token',
        'snap_redirect_url',
        'status',
        'certificate_code',
        'source',
        'paid_at',
        'expires_at',
        'ip_address',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'base_amount' => 'integer',
            'fee_amount' => 'integer',
            'total_amount' => 'integer',
            'fee_covered_by_donor' => 'boolean',
            'paid_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function donorDisplayName(): string
    {
        return $this->is_anonymous ? 'Hamba Allah' : $this->donor_name;
    }

    /**
     * @return BelongsTo<Program, $this>
     */
    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class, 'program_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

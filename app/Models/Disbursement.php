<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Disbursement extends Model
{
    protected $fillable = [
        'code',
        'program_id',
        'date_label',
        'program_title',
        'beneficiary_unit',
        'akad_type',
        'amount',
        'usage_note',
        'document_code',
        'is_public',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'is_public' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Program, $this>
     */
    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class, 'program_id');
    }

    /**
     * @return HasMany<DisbursementProof, $this>
     */
    public function proofs(): HasMany
    {
        return $this->hasMany(DisbursementProof::class, 'disbursement_id')->orderBy('sort_order');
    }
}

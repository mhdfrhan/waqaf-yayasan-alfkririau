<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Program extends Model
{
    protected $fillable = [
        'category_id',
        'code',
        'slug',
        'title',
        'akad_type',
        'beneficiary_unit',
        'summary',
        'story_paragraphs',
        'usage_breakdown',
        'image_url',
        'image_alt',
        'target_amount',
        'collected_amount',
        'donor_count',
        'days_remaining',
        'is_urgent',
        'min_amount',
        'allow_custom_amount',
        'status',
        'legal_note',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'story_paragraphs' => 'array',
            'usage_breakdown' => 'array',
            'target_amount' => 'integer',
            'collected_amount' => 'integer',
            'donor_count' => 'integer',
            'days_remaining' => 'integer',
            'is_urgent' => 'boolean',
            'min_amount' => 'integer',
            'allow_custom_amount' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<ProgramCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(ProgramCategory::class, 'category_id');
    }

    /**
     * @return HasMany<ProgramPackage, $this>
     */
    public function packages(): HasMany
    {
        return $this->hasMany(ProgramPackage::class, 'program_id')->orderBy('sort_order');
    }

    /**
     * @return HasMany<ProgramUpdate, $this>
     */
    public function updates(): HasMany
    {
        return $this->hasMany(ProgramUpdate::class, 'program_id')->latest('id');
    }

    /**
     * @return HasMany<Donation, $this>
     */
    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class, 'program_id');
    }

    /**
     * @return HasMany<Disbursement, $this>
     */
    public function disbursements(): HasMany
    {
        return $this->hasMany(Disbursement::class, 'program_id');
    }
}

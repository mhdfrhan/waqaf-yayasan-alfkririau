<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OfficialBankAccount extends Model
{
    protected $fillable = [
        'code',
        'bank_name',
        'account_number',
        'account_holder',
        'fund_designation',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}

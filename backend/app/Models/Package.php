<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Package extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'total_cost',
        'total_price',
        'items',
    ];

    protected $casts = [
        'items' => 'array',
        'total_cost' => 'decimal:2',
        'total_price' => 'decimal:2',
    ];
}

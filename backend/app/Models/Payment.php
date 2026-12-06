<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable=[
        'order_id',
        'amount',
        'payment_method',
        'payment_status',
        'transaction_id',
        'paid_at',
        
    ];

    /**
     * Get the order associated with this payment.
     */
    public function order(){
        return $this->belongsTo(Order::class);
    }

    /**
     * Generate a fallback transaction ID matching the seeded TXN-<METHOD>-... format.
     */
    public static function generateTransactionId(string $method = 'Cash'): string
    {
        $prefix = strtoupper(str_replace(' ', '', $method));
        return 'TXN-' . $prefix . '-' . strtoupper(uniqid());
    }

}

<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $guarded = [];
    public function business() { return $this->belongsTo(Business::class)->select('id', 'name'); }
    public function customer() { return $this->belongsTo(User::class); }
    public function toArray() { return ['_id' => $this->id] + parent::toArray(); }
}

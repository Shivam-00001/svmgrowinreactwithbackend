<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Business extends Model
{
    protected $guarded = [];
    protected $casts = ['packages' => 'array', 'openDates' => 'array', 'owner' => 'integer'];
    public function toArray() { return ['_id' => $this->id] + parent::toArray(); }
}

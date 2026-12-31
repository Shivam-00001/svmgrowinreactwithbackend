<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;
    protected $guarded = [];
    protected $hidden = ['password', 'remember_token', 'otp', 'otp_expires', 'otp_tries'];
    protected $casts = ['password' => 'hashed', 'otp_expires' => 'datetime'];
    public function toArray() { return ['_id' => $this->id] + parent::toArray(); }
}

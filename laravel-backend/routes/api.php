<?php
use App\Http\Controllers\SvmController as C;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:10,1')->group(function () {
    foreach (['register', 'login', 'otp', 'reset'] as $a) Route::post($a, [C::class, $a]);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('businesses', [C::class, 'businesses']);
    Route::post('businesses', [C::class, 'addBusiness']);
    Route::patch('businesses/{id}', [C::class, 'updateBusiness']);
    Route::get('bookings', [C::class, 'bookings']);
    Route::post('bookings', [C::class, 'book']);
    Route::get('users', [C::class, 'users']);
    Route::delete('{kind}/{id}', [C::class, 'destroy']);
});

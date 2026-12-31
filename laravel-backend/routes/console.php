<?php
use App\Models\User;
use Illuminate\Support\Facades\Artisan;

Artisan::command('svm:admin {email} {password}', function (string $email, string $password) {
    User::updateOrCreate(['mobile' => 'admin'], ['type' => 'admin', 'email' => strtolower($email), 'password' => $password]);
    $this->info('Admin ready.');
});

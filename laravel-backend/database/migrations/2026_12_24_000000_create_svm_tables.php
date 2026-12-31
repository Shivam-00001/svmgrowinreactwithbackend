<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->string('name')->nullable()->change();
            $t->string('type')->default('customer');
            $t->string('mobile')->unique();
            $t->string('otp')->nullable();
            $t->timestamp('otp_expires')->nullable();
            $t->unsignedTinyInteger('otp_tries')->default(0);
        });
        Schema::create('businesses', function (Blueprint $t) {
            $t->id();
            $t->foreignId('owner')->constrained('users')->cascadeOnDelete();
            $t->string('name');
            $t->string('address');
            $t->longText('photo');
            foreach (['facebook', 'instagram', 'youtube'] as $c) $t->string($c)->nullable();
            $t->json('packages');
            $t->json('openDates');
            $t->timestamps();
        });
        Schema::create('bookings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('business_id')->constrained()->cascadeOnDelete();
            $t->foreignId('customer_id')->constrained('users')->cascadeOnDelete();
            $t->string('package');
            $t->unsignedInteger('price');
            $t->date('date');
            $t->timestamps();
        });
    }
};

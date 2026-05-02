<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('packages', function (Blueprint $table) {
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('total_cost', 10, 2);
            $table->decimal('total_price', 10, 2);
            $table->json('items');
        });
    }

    public function down(): void
    {
        Schema::table('packages', function (Blueprint $table) {
            $table->dropColumn(['name', 'description', 'total_cost', 'total_price', 'items']);
        });
    }
};

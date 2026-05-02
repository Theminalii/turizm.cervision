<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->foreignId('customer_id')->nullable()->constrained()->onDelete('cascade');
        });

        // Create customers for existing bookings
        $bookings = DB::table('bookings')->whereNotNull('customer_name')->get();
        foreach ($bookings as $booking) {
            $customer = DB::table('customers')->insertGetId([
                'name' => $booking->customer_name,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('bookings')->where('id', $booking->id)->update(['customer_id' => $customer]);
        }

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('customer_name');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('customer_name');
        });

        // Restore customer names from customers table
        $bookings = DB::table('bookings')->whereNotNull('customer_id')->get();
        foreach ($bookings as $booking) {
            $customer = DB::table('customers')->where('id', $booking->customer_id)->first();
            if ($customer) {
                DB::table('bookings')->where('id', $booking->id)->update(['customer_name' => $customer->name]);
            }
        }

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropForeign(['customer_id']);
            $table->dropColumn('customer_id');
        });
    }
};

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    // Bütün rezervasiyaları gətirir
    public function index()
    {
        return response()->json(Booking::with('customer')->latest()->get());
    }

    // Yeni rezervasiya yaradır
    public function store(Request $request)
    {
        // 1. Məlumatların doğruluğunu yoxla
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'customer_name' => 'required_without:customer_id|string|max:255',
            'customer_email' => 'nullable|email',
            'customer_phone' => 'nullable|string|max:20',
            'customer_passport' => 'nullable|string|max:20',
            'customer_birth_date' => 'nullable|date',
            'customer_address' => 'nullable|string',
            'package_id' => 'nullable|exists:packages,id',
            'service_type'  => 'required_without:package_id|in:flight,hotel,transfer,tour',
            'destination'   => 'required_without:package_id|string',
            'booking_date'  => 'required|date',
            'amount'        => 'required|numeric',
            'status'        => 'required|in:confirmed,pending,processing,cancelled',
        ]);

        // 2. Müştəri yarad və ya mövcud olanı istifadə et
        $customerId = $validated['customer_id'] ?? null;

        if (!$customerId) {
            // Yeni müştəri yarad
            $customer = Customer::create([
                'name' => $validated['customer_name'],
                'email' => $validated['customer_email'] ?? null,
                'phone' => $validated['customer_phone'] ?? null,
                'passport_number' => $validated['customer_passport'] ?? null,
                'birth_date' => $validated['customer_birth_date'] ?? null,
                'address' => $validated['customer_address'] ?? null,
            ]);
            $customerId = $customer->id;
        }

        // 3. Avtomatik rezervasiya nömrəsi yarat
        $bookingData = [
            'customer_id' => $customerId,
            'package_id' => $validated['package_id'] ?? null,
            'service_type' => $validated['service_type'] ?? null,
            'destination' => $validated['destination'] ?? null,
            'booking_date' => $validated['booking_date'],
            'amount' => $validated['amount'],
            'status' => $validated['status'],
            'booking_number' => 'BK-' . strtoupper(uniqid()),
        ];

        // 4. Bazaya yaz
        $booking = Booking::create($bookingData);

        // 5. Uğurlu cavab qaytar
        return response()->json([
            'message' => 'Rezervasiya uğurla yaradıldı',
            'data' => $booking->load('customer')
        ], 201);
    }
}
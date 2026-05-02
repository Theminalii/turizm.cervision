<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Passenger;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    // Bütün rezervasiyaları gətirir
    public function index()
    {
        return response()->json(Booking::with('passengers')->latest()->get());
    }

    // Yeni rezervasiya yaradır
    public function store(Request $request)
    {
        // 1. Məlumatların doğruluğunu yoxla
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'service_type'  => 'required|in:flight,hotel,transfer,tour',
            'destination'   => 'required|string',
            'booking_date'  => 'required|date',
            'amount'        => 'required|numeric',
            'status'        => 'required|in:confirmed,pending,processing,cancelled',
            'passengers'    => 'nullable|array',
            'passengers.*.name' => 'required_with:passengers|string|max:255',
            'passengers.*.passport_number' => 'required_with:passengers|string|max:255',
            'passengers.*.birth_date' => 'required_with:passengers|date',
        ]);

        // 2. Avtomatik rezervasiya nömrəsi yarat
        $validated['booking_number'] = 'BK-' . strtoupper(uniqid());

        // 3. Bazaya yaz
        $booking = Booking::create($validated);

        // 4. Sərnişinləri əlavə et
        if (isset($validated['passengers'])) {
            foreach ($validated['passengers'] as $passengerData) {
                $booking->passengers()->create($passengerData);
            }
        }

        // 5. Uğurlu cavab qaytar
        return response()->json([
            'message' => 'Rezervasiya uğurla yaradıldı',
            'data' => $booking->load('passengers')
        ], 201);
    }

    // Tək rezervasiyanı gətirir
    public function show($id)
    {
        $booking = Booking::with('passengers')->find($id);

        if (!$booking) {
            return response()->json([
                'message' => 'Rezervasiya tapılmadı'
            ], 404);
        }

        return response()->json($booking);
    }

    // Rezervasiyanı redaktə edir
    public function update(Request $request, $id)
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'message' => 'Rezervasiya tapılmadı'
            ], 404);
        }

        $validated = $request->validate([
            'customer_name' => 'string|max:255',
            'service_type'  => 'in:flight,hotel,transfer,tour',
            'destination'   => 'string',
            'booking_date'  => 'date',
            'amount'        => 'numeric',
            'status'        => 'in:confirmed,pending,processing,cancelled',
            'passengers'    => 'nullable|array',
            'passengers.*.name' => 'required_with:passengers|string|max:255',
            'passengers.*.passport_number' => 'required_with:passengers|string|max:255',
            'passengers.*.birth_date' => 'required_with:passengers|date',
        ]);

        $booking->update($validated);

        // Sərnişinləri yenilə
        if (isset($validated['passengers'])) {
            $booking->passengers()->delete(); // Köhnə sərnişinləri sil
            foreach ($validated['passengers'] as $passengerData) {
                $booking->passengers()->create($passengerData);
            }
        }

        return response()->json([
            'message' => 'Rezervasiya uğurla güncəlləndi',
            'data' => $booking->load('passengers')
        ]);
    }

    // Rezervasiyanı silir
    public function destroy($id)
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'message' => 'Rezervasiya tapılmadı'
            ], 404);
        }

        $booking->delete();

        return response()->json([
            'message' => 'Rezervasiya uğurla silindi'
        ]);
    }
}
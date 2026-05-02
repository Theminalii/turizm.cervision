<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\Request;

class PackageController extends Controller
{
    public function index()
    {
        return response()->json(Package::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'total_cost' => 'required|numeric',
            'total_price' => 'required|numeric',
            'items' => 'required|array',
        ]);

        $package = Package::create($validated);

        return response()->json([
            'message' => 'Paket uğurla yaradıldı',
            'data' => $package
        ], 201);
    }

    public function show($id)
    {
        $package = Package::find($id);

        if (!$package) {
            return response()->json([
                'message' => 'Paket tapılmadı'
            ], 404);
        }

        return response()->json($package);
    }

    public function update(Request $request, $id)
    {
        $package = Package::find($id);

        if (!$package) {
            return response()->json([
                'message' => 'Paket tapılmadı'
            ], 404);
        }

        $validated = $request->validate([
            'name' => 'string|max:255',
            'description' => 'nullable|string',
            'total_cost' => 'numeric',
            'total_price' => 'numeric',
            'items' => 'array',
        ]);

        $package->update($validated);

        return response()->json([
            'message' => 'Paket uğurla güncəlləndi',
            'data' => $package
        ]);
    }

    public function destroy($id)
    {
        $package = Package::find($id);

        if (!$package) {
            return response()->json([
                'message' => 'Paket tapılmadı'
            ], 404);
        }

        $package->delete();

        return response()->json([
            'message' => 'Paket uğurla silindi'
        ]);
    }
}

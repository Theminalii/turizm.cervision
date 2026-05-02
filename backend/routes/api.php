<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\CustomerController;

Route::apiResource('bookings', BookingController::class);
Route::apiResource('packages', PackageController::class);
Route::apiResource('customers', CustomerController::class);
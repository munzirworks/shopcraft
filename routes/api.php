<?php

use App\Http\Controllers\AttributeController;
use App\Http\Controllers\AttributeValueController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\VariantController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public catalog browsing (e.g. mobile app guests) — read-only.
Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
Route::apiResource('products', ProductController::class)->only(['index', 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::post('/products/{product}/image', [ProductController::class, 'uploadImage']);
    Route::delete('/products/{product}/image', [ProductController::class, 'deleteImage']);

    Route::apiResource('attributes', AttributeController::class);
    Route::post('/attributes/{attribute}/values', [AttributeValueController::class, 'store']);
    Route::match(['put', 'patch'], '/attribute-values/{attributeValue}', [AttributeValueController::class, 'update']);
    Route::delete('/attribute-values/{attributeValue}', [AttributeValueController::class, 'destroy']);
    Route::post('/attribute-values/{attributeValue}/image', [AttributeValueController::class, 'uploadImage']);
    Route::delete('/attribute-values/{attributeValue}/image', [AttributeValueController::class, 'deleteImage']);

    Route::post('/products/{product}/variants', [VariantController::class, 'store']);
    Route::post('/products/{product}/variants/generate', [VariantController::class, 'generate']);
    Route::match(['put', 'patch'], '/variants/{variant}', [VariantController::class, 'update']);
    Route::delete('/variants/{variant}', [VariantController::class, 'destroy']);
    Route::post('/variants/{variant}/image', [VariantController::class, 'uploadImage']);
    Route::delete('/variants/{variant}/image', [VariantController::class, 'deleteImage']);
});

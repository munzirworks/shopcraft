<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category', 'variants.images', 'images');

        if (! $request->user('sanctum')) {
            $query->where('status', 'active');
        }

        return $query->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:products,slug'],
            'description' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'price' => ['required', 'numeric', 'min:0'],
            'sku' => ['nullable', 'string', 'max:255', 'unique:product_variants,sku'],
            'stock' => ['nullable', 'integer', 'min:0'],
        ]);

        $product = DB::transaction(function () use ($validated) {
            $product = Product::create([
                'category_id' => $validated['category_id'],
                'name' => $validated['name'],
                'slug' => $validated['slug'] ?? Str::slug($validated['name']),
                'description' => $validated['description'] ?? null,
                'status' => $validated['status'] ?? 'active',
            ]);

            $product->variants()->create([
                'sku' => $validated['sku'] ?? null,
                'price' => $validated['price'],
                'stock' => $validated['stock'] ?? 0,
            ]);

            return $product;
        });

        return response()->json($product->load('category', 'variants.images', 'images'), 201);
    }

    public function show(Request $request, Product $product)
    {
        if ($product->status !== 'active' && ! $request->user('sanctum')) {
            abort(404);
        }

        return $product->load('category', 'images', 'variants.attributeValues.attribute', 'variants.images');
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('products', 'slug')->ignore($product->id)],
            'description' => ['sometimes', 'nullable', 'string'],
            'status' => ['sometimes', Rule::in(['active', 'inactive'])],
        ]);

        $product->update($validated);

        return $product->load('category', 'variants.images', 'images');
    }

    public function destroy(Product $product)
    {
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        foreach ($product->variants as $variant) {
            foreach ($variant->images as $image) {
                Storage::disk('public')->delete($image->path);
                $image->delete();
            }
        }

        $product->delete();

        return response()->json(null, 204);
    }

    public function uploadImage(Request $request, Product $product)
    {
        $request->validate([
            'image' => ['required', 'image', 'max:2048'],
        ]);

        foreach ($product->images as $existing) {
            Storage::disk('public')->delete($existing->path);
            $existing->delete();
        }

        $path = $request->file('image')->store('products', 'public');

        $image = $product->images()->create(['path' => $path]);

        return response()->json($image, 201);
    }

    public function deleteImage(Product $product)
    {
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        return response()->json(null, 204);
    }
}

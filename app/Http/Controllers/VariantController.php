<?php

namespace App\Http\Controllers;

use App\Models\AttributeValue;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class VariantController extends Controller
{
    public function store(Request $request, Product $product)
    {
        $validated = $request->validate([
            'sku' => ['nullable', 'string', 'max:255', 'unique:product_variants,sku'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'attribute_value_ids' => ['sometimes', 'array'],
            'attribute_value_ids.*' => ['integer', 'exists:attribute_values,id'],
        ]);

        $variant = DB::transaction(function () use ($product, $validated) {
            $variant = $product->variants()->create([
                'sku' => $validated['sku'] ?? null,
                'price' => $validated['price'],
                'stock' => $validated['stock'] ?? 0,
            ]);

            if (! empty($validated['attribute_value_ids'])) {
                $variant->attributeValues()->attach($validated['attribute_value_ids']);
            }

            return $variant;
        });

        return response()->json($variant->load('attributeValues.attribute'), 201);
    }

    /**
     * Generate one variant per combination of the given attribute value groups
     * (cartesian product), e.g. [Red, Blue] x [S, M] -> 4 variants.
     */
    public function generate(Request $request, Product $product)
    {
        $validated = $request->validate([
            'attribute_value_ids' => ['required', 'array', 'min:1'],
            'attribute_value_ids.*' => ['array', 'min:1'],
            'attribute_value_ids.*.*' => ['integer', 'exists:attribute_values,id'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'sku_prefix' => ['nullable', 'string', 'max:100'],
        ]);

        $combinations = array_reduce($validated['attribute_value_ids'], function ($carry, $group) {
            if (empty($carry)) {
                return array_map(fn ($id) => [$id], $group);
            }

            $result = [];
            foreach ($carry as $combo) {
                foreach ($group as $id) {
                    $result[] = [...$combo, $id];
                }
            }

            return $result;
        }, []);

        $prefix = $validated['sku_prefix'] ?? $product->slug;

        $variants = DB::transaction(function () use ($product, $combinations, $validated, $prefix) {
            return collect($combinations)->map(function ($valueIds) use ($product, $validated, $prefix) {
                $values = AttributeValue::whereIn('id', $valueIds)->pluck('value');

                $sku = collect([$prefix, ...$values])
                    ->map(fn ($part) => Str::upper(Str::slug($part, '-')))
                    ->implode('-');

                $variant = $product->variants()->create([
                    'sku' => $sku,
                    'price' => $validated['price'],
                    'stock' => $validated['stock'] ?? 0,
                ]);

                $variant->attributeValues()->attach($valueIds);

                return $variant->load('attributeValues.attribute');
            });
        });

        return response()->json($variants, 201);
    }

    public function update(Request $request, ProductVariant $variant)
    {
        $validated = $request->validate([
            'sku' => ['sometimes', 'nullable', 'string', 'max:255', Rule::unique('product_variants', 'sku')->ignore($variant->id)],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'attribute_value_ids' => ['sometimes', 'array'],
            'attribute_value_ids.*' => ['integer', 'exists:attribute_values,id'],
        ]);

        $variant->update(collect($validated)->except('attribute_value_ids')->toArray());

        if (array_key_exists('attribute_value_ids', $validated)) {
            $variant->attributeValues()->sync($validated['attribute_value_ids']);
        }

        return $variant->load('attributeValues.attribute');
    }

    public function destroy(ProductVariant $variant)
    {
        foreach ($variant->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        $variant->delete();

        return response()->json(null, 204);
    }

    public function uploadImage(Request $request, ProductVariant $variant)
    {
        $request->validate([
            'image' => ['required', 'image', 'max:2048'],
        ]);

        foreach ($variant->images as $existing) {
            Storage::disk('public')->delete($existing->path);
            $existing->delete();
        }

        $path = $request->file('image')->store('variants', 'public');

        $image = $variant->images()->create(['path' => $path]);

        return response()->json($image, 201);
    }

    public function deleteImage(ProductVariant $variant)
    {
        foreach ($variant->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        return response()->json(null, 204);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\AttributeValue;
use App\Models\ProductAttribute;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AttributeValueController extends Controller
{
    public function store(Request $request, ProductAttribute $attribute)
    {
        $validated = $request->validate([
            'value' => ['required', 'string', 'max:255'],
        ]);

        $value = $attribute->values()->create($validated);

        return response()->json($value, 201);
    }

    public function update(Request $request, AttributeValue $attributeValue)
    {
        $validated = $request->validate([
            'value' => ['required', 'string', 'max:255'],
        ]);

        $attributeValue->update($validated);

        return $attributeValue;
    }

    public function destroy(AttributeValue $attributeValue)
    {
        foreach ($attributeValue->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        $attributeValue->delete();

        return response()->json(null, 204);
    }

    public function uploadImage(Request $request, AttributeValue $attributeValue)
    {
        $request->validate([
            'image' => ['required', 'image', 'max:2048'],
        ]);

        foreach ($attributeValue->images as $existing) {
            Storage::disk('public')->delete($existing->path);
            $existing->delete();
        }

        $path = $request->file('image')->store('attribute-values', 'public');

        $image = $attributeValue->images()->create(['path' => $path]);

        return response()->json($image, 201);
    }

    public function deleteImage(AttributeValue $attributeValue)
    {
        foreach ($attributeValue->images as $image) {
            Storage::disk('public')->delete($image->path);
            $image->delete();
        }

        return response()->json(null, 204);
    }
}

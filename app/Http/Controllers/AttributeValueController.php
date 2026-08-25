<?php

namespace App\Http\Controllers;

use App\Models\AttributeValue;
use App\Models\ProductAttribute;
use Illuminate\Http\Request;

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
        $attributeValue->delete();

        return response()->json(null, 204);
    }
}

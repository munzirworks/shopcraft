<?php

namespace App\Http\Controllers;

use App\Models\ProductAttribute;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttributeController extends Controller
{
    public function index()
    {
        return ProductAttribute::with('values.images')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:attributes,name'],
        ]);

        $attribute = ProductAttribute::create($validated);

        return response()->json($attribute->load('values.images'), 201);
    }

    public function show(ProductAttribute $attribute)
    {
        return $attribute->load('values.images');
    }

    public function update(Request $request, ProductAttribute $attribute)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('attributes', 'name')->ignore($attribute->id)],
        ]);

        $attribute->update($validated);

        return $attribute->load('values.images');
    }

    public function destroy(ProductAttribute $attribute)
    {
        $attribute->delete();

        return response()->json(null, 204);
    }
}

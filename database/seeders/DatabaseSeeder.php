<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductAttribute;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        $color = ProductAttribute::create(['name' => 'Color']);
        $colorValues = collect(['Red', 'Blue', 'Black'])
            ->mapWithKeys(fn ($value) => [$value => $color->values()->create(['value' => $value])]);

        $size = ProductAttribute::create(['name' => 'Size']);
        $sizeValues = collect(['S', 'M', 'L'])
            ->mapWithKeys(fn ($value) => [$value => $size->values()->create(['value' => $value])]);

        $apparel = Category::create(['name' => 'Apparel', 'slug' => 'apparel']);
        $electronics = Category::create(['name' => 'Electronics', 'slug' => 'electronics']);

        // Variant product: every Color x Size combination gets its own variant.
        $tshirt = Product::create([
            'category_id' => $apparel->id,
            'name' => 'Classic T-Shirt',
            'slug' => 'classic-t-shirt',
            'description' => 'A classic fit t-shirt available in multiple colors and sizes.',
        ]);

        foreach (['Red', 'Blue', 'Black'] as $colorName) {
            foreach (['S', 'M', 'L'] as $sizeName) {
                $variant = $tshirt->variants()->create([
                    'sku' => 'TSHIRT-'.strtoupper($colorName).'-'.$sizeName,
                    'price' => 29.90,
                    'stock' => 20,
                ]);

                $variant->attributeValues()->attach([
                    $colorValues[$colorName]->id,
                    $sizeValues[$sizeName]->id,
                ]);
            }
        }

        // Simple product: no attributes/choices, but still gets one default variant.
        $usbCable = Product::create([
            'category_id' => $electronics->id,
            'name' => 'USB-C Cable',
            'slug' => 'usb-c-cable',
            'description' => 'A 1m USB-C charging and data cable.',
        ]);

        $usbCable->variants()->create([
            'sku' => 'USB-C-CABLE-1M',
            'price' => 9.90,
            'stock' => 100,
        ]);
    }
}

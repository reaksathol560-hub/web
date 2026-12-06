<?php

namespace Tests\Feature;

use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MenuItemTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_and_update_menu_item_with_long_image_link(): void
    {
        $category = Category::create([
            'name' => 'Drinks',
        ]);

        $longImageUrl = 'https://example.com/images/' . str_repeat('a', 300) . '.jpg';

        $createResponse = $this->postJson('/api/menuItems', [
            'category_id' => $category->id,
            'name' => 'Iced Coffee',
            'price' => 2.50,
            'status' => 'available',
            'image' => $longImageUrl,
            'description' => 'Fresh brewed iced coffee',
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('menuItem.name', 'Iced Coffee')
            ->assertJsonPath('menuItem.image', $longImageUrl);

        $menuItemId = $createResponse->json('menuItem.id');
        $updatedUrl = 'https://cdn.example.com/coffee-updated.png';

        $updateResponse = $this->putJson("/api/menuItems/{$menuItemId}", [
            'category_id' => $category->id,
            'name' => 'Iced Latte',
            'price' => 3.00,
            'status' => 'available',
            'image' => $updatedUrl,
        ]);

        $updateResponse->assertOk()
            ->assertJsonPath('menuItem.name', 'Iced Latte')
            ->assertJsonPath('menuItem.image', $updatedUrl);
    }

    public function test_update_returns_422_on_validation_error(): void
    {
        $category = Category::create([
            'name' => 'Food',
        ]);

        $menuItem = $this->postJson('/api/menuItems', [
            'category_id' => $category->id,
            'name' => 'Fried Rice',
            'price' => 4.00,
            'status' => 'available',
        ])->json('menuItem');

        $response = $this->putJson("/api/menuItems/{$menuItem['id']}", [
            'category_id' => $category->id,
            'name' => '',
            'price' => -5,
            'status' => 'available',
        ]);

        $response->assertStatus(422);
    }
}

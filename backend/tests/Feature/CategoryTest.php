<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_read_create_update_delete_category_and_assign_menu_items(): void
    {
        $sourceCategory = Category::create(['name' => 'Drinks']);
        $food = MenuItem::create([
            'category_id' => $sourceCategory->id,
            'name' => 'Amok Trey',
            'description' => 'Traditional steamed fish curry',
            'price' => 6.50,
            'status' => 'available',
        ]);

        // Create category
        $createResponse = $this->postJson('/api/categories', [
            'name' => 'Khmer Mains',
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('name', 'Khmer Mains');
        $categoryId = $createResponse->json('id');

        // Read index with count
        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Drinks', 'menu_items_count' => 1])
            ->assertJsonFragment(['name' => 'Khmer Mains', 'menu_items_count' => 0]);

        // Update category name and put existing menu food into it
        $this->putJson("/api/categories/{$categoryId}", [
            'name' => 'Signature Khmer Mains',
            'menu_item_ids' => [$food->id],
        ])
            ->assertOk()
            ->assertJsonPath('name', 'Signature Khmer Mains')
            ->assertJsonPath('menu_items_count', 1);

        // Read single category with menu items
        $this->getJson("/api/categories/{$categoryId}")
            ->assertOk()
            ->assertJsonPath('name', 'Signature Khmer Mains')
            ->assertJsonPath('menu_items.0.id', $food->id);

        // Validation returns 422 on duplicate name
        $this->putJson("/api/categories/{$categoryId}", [
            'name' => 'Drinks',
        ])->assertStatus(422);

        // Delete category
        $this->deleteJson("/api/categories/{$sourceCategory->id}")
            ->assertOk();

        $this->assertDatabaseMissing('categories', ['id' => $sourceCategory->id]);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\RestaurantTable;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_returns_dynamic_database_stats(): void
    {
        $user = User::create([
            'name' => 'Staff',
            'email' => 'staff@example.com',
            'password' => '123456',
            'role' => 'staff',
        ]);
        $category = Category::create(['name' => 'Mains']);
        $menuItem = MenuItem::create([
            'category_id' => $category->id,
            'name' => 'Beef Lok Lak',
            'price' => 5.50,
            'status' => 'available',
        ]);
        $table = RestaurantTable::create([
            'table_number' => 1,
            'capacity' => 4,
            'status' => 'available',
        ]);
        Order::create([
            'user_id' => $user->id,
            'table_id' => $table->id,
            'subtotal' => 5.50,
            'total_discount' => 0,
            'total_amount' => 5.50,
            'status' => 'Pending',
            'payment_status' => 'Paid',
        ]);

        $response = $this->getJson('/api/dashboard');

        $response->assertOk()
            ->assertJsonPath('today_orders_count', 1)
            ->assertJsonPath('open_orders_count', 1)
            ->assertJsonPath('available_tables_count', 1)
            ->assertJsonPath('total_tables_count', 1)
            ->assertJsonPath('total_menu_items', 1)
            ->assertJsonPath('total_categories', 1)
            ->assertJsonPath('menu_items.0.id', $menuItem->id);
    }
}

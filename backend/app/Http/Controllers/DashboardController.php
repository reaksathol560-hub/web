<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\Payment;
use App\Models\RestaurantTable;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->startOfDay();

        $todayOrdersCount = Order::where('created_at', '>=', $today)->count();
        $todayPaidOrdersSales = (float) Order::where('created_at', '>=', $today)
            ->where('payment_status', 'Paid')
            ->sum('total_amount');

        $todayCompletedPayments = (float) Payment::where('payment_status', 'Completed')
            ->where('paid_at', '>=', $today)
            ->sum('amount');

        $openOrdersCount = Order::whereIn('status', ['Pending', 'Preparing', 'Ready'])->count();
        $availableTablesCount = RestaurantTable::where('status', 'available')->count();
        $totalTablesCount = RestaurantTable::count();
        $totalMenuItems = MenuItem::count();
        $totalCategories = Category::count();

        $recentOrders = Order::with(['table', 'user'])
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        $menuItems = MenuItem::with('category')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        return response()->json([
            'today_paid_sales' => $todayCompletedPayments > 0 ? $todayCompletedPayments : $todayPaidOrdersSales,
            'today_orders_count' => $todayOrdersCount,
            'open_orders_count' => $openOrdersCount,
            'available_tables_count' => $availableTablesCount,
            'total_tables_count' => $totalTablesCount,
            'total_menu_items' => $totalMenuItems,
            'total_categories' => $totalCategories,
            'recent_orders' => $recentOrders,
            'menu_items' => $menuItems,
        ]);
    }
}

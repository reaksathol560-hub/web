<?php

namespace Database\Seeders;

use App\Models\MenuItem;
use App\Models\Category;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MenuItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categoryIds = Category::pluck('id', 'name');

        $items = [
            ['id' => '1', 'category' => 'ពេលថ្ងៃ', 'name' => 'ស៊ុបគោ', 'description' => 'ស៊ុបគោរសជាតិឈ្ងុយឆ្ងាញ់', 'price' => 4.00, 'image' => 'https://i.ytimg.com/vi/lPWMIOFysKE/maxresdefault.jpg', 'status' => 'available'],
            ['id' => '2', 'category' => 'ពេលថ្ងៃ', 'name' => 'ឆាខ្ទឹម', 'description' => 'ឆាខ្ទឹមសបំពងឈ្ងុយ', 'price' => 2.50, 'image' => 'https://i.ytimg.com/vi/rMtgWlVu3k4/maxresdefault.jpg', 'status' => 'available'],
            ['id' => '3', 'category' => 'ពេលថ្ងៃ', 'name' => 'ស្ងោរត្រឡាច', 'description' => 'ស្ងោរត្រឡាចជាមួយសាច់ជ្រូក', 'price' => 3.00, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKhy-oX_h6LJ0Kyfj91YmZ_JEvMGsKqUgur_Pnps3g9-TApZ8oBcERMR4K&s=10', 'status' => 'available'],
            ['id' => '4', 'category' => 'ពេលថ្ងៃ', 'name' => 'ពងទាចៀនស្អំ', 'description' => 'ពងទាចៀនជាមួយស្អំ', 'price' => 2.00, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIzoyfJBhTYn6zJ5drFmYJPpdtgLHbzrVpygTONnaOX0VcfiWsQZzT-Rpf&s=10', 'status' => 'available'],
            ['id' => '5', 'category' => 'ពេលថ្ងៃ', 'name' => 'ស្ងោរជ្រក់', 'description' => 'ស្ងោរជ្រក់សាច់មាន់រសជាតិជូរអែម', 'price' => 3.50, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVB4CtzuTPfkjUjI4MMVXTWWuDk3CtN5PwU5Nim8Ara3uQMHhxokmXqSk&s=10', 'status' => 'available'],
            ['id' => '6', 'category' => 'ពេលថ្ងៃ', 'name' => 'ម្ហូបត្រកួន', 'description' => 'ឆាត្រកួនប្រេងខ្យល់', 'price' => 2.00, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7Jpf4nE3Xm2iQz3LLzMKF2L3ubXsQqo4cLg_VtFUwE4CVcwMEosomAXIx&s=10', 'status' => 'available'],
            ['id' => '7', 'category' => 'ពេលថ្ងៃ', 'name' => 'ឆាត្រកួន', 'description' => 'ឆាត្រកួនជាមួយសាច់ជ្រូក', 'price' => 2.50, 'image' => 'https://i.ytimg.com/vi/Eby9W4bY-yo/maxresdefault.jpg', 'status' => 'available'],
            ['id' => '8', 'category' => 'ពេលល្ងាច', 'name' => 'ទឹកសុទ្ធ', 'description' => 'ទឹកសុទ្ធត្រជាក់', 'price' => 0.50, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwQpqrbv6E3xrqnKfF22pkCm3U-sezDMDG-QDaAB_XJQ&s', 'status' => 'available'],
            ['id' => '9', 'category' => 'ពេលព្រឹក', 'name' => 'បាយសាច់ជ្រូក', 'description' => 'បាយសាច់ជ្រូកអាំងពេលព្រឹក', 'price' => 1.50, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSNusKp0mZ79q5QnP-1aqoOg_XD2Tm6_dlmogJREVh5mvhy8FoS9HY08M&s=10', 'status' => 'available'],
            ['id' => '10', 'category' => 'ពេលព្រឹក', 'name' => 'បាយមាន់', 'description' => 'បាយមាន់ស្ទោរទឹកត្រីបុក', 'price' => 2.50, 'image' => 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsspsYjYwaIqrxYXKej16T9PwaDokkdWF1RmcmH7yS84NiRRw5a_g7iWk&s=10', 'status' => 'available'],
            ['id' => '11', 'category' => 'ភេសជ្ជៈ', 'name' => 'បាយ', 'description' => 'បាយសមួយចាន', 'price' => 0.50, 'image' => 'https://domnor.com/admin/images/product/2021-06-14-22-31-42_1.jpg?v=1', 'status' => 'available'],
            ['id' => '12', 'category' => 'ពេលល្ងាច', 'name' => 'គុយទាវ', 'description' => 'គុយទាវសាច់ជ្រូកទឹកស៊ុប', 'price' => 2.50, 'image' => 'https://i.ytimg.com/vi/ZbZAQ-Q56cY/sddefault.jpg', 'status' => 'available'],
            ['id' => '13', 'category' => 'ពេលល្ងាច', 'name' => 'បបរគ្រឿង', 'description' => 'បបរគ្រឿងសាច់ជ្រូកក្តៅៗ', 'price' => 2.00, 'image' => 'https://i.ytimg.com/vi/0lNzwthYjS0/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJDovOX_wMOCPiMsNAGGODqBCDgqAE=&rs=AOn4CLAu6qmen6EXnW9esPb_-Sy5pMOuHg&usqp=CBU', 'status' => 'available'],

        ];

        foreach ($items as $item) {
            MenuItem::updateOrCreate(
                ['name' => $item['name']],
                [
                    'category_id' => $categoryIds[$item['category']],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'image' => $item['image'] ?? null,
                    'status' => $item['status'],
                ]
            );
        }
    }
}

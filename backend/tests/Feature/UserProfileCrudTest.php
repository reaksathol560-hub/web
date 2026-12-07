<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserProfileCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_read_update_and_delete_user_login(): void
    {
        // Create
        $createResponse = $this->postJson('/api/users', [
            'name' => 'Sokha Dara',
            'email' => 'sokha@gmail.com',
            'password' => 'secret123',
            'role' => 'staff',
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('name', 'Sokha Dara')
            ->assertJsonPath('email', 'sokha@gmail.com')
            ->assertJsonPath('role', 'staff');

        $userId = $createResponse->json('id');

        // Read list & single profile
        $this->getJson('/api/users?search=sokha')
            ->assertOk()
            ->assertJsonPath('data.0.email', 'sokha@gmail.com');

        $this->getJson("/api/users/{$userId}")
            ->assertOk()
            ->assertJsonPath('id', $userId)
            ->assertJsonPath('name', 'Sokha Dara');

        // Update without changing password
        $this->putJson("/api/users/{$userId}", [
            'name' => 'Sokha Updated',
            'email' => 'sokha.updated@gmail.com',
            'role' => 'admin',
            'password' => '',
        ])
            ->assertOk()
            ->assertJsonPath('name', 'Sokha Updated')
            ->assertJsonPath('role', 'admin');

        // Login with original password still works
        $this->postJson('/api/login', [
            'email' => 'sokha.updated@gmail.com',
            'password' => 'secret123',
        ])->assertOk()->assertJsonPath('success', true);

        // Update password and verify new password works
        $this->putJson("/api/users/{$userId}", [
            'password' => 'newpass123',
        ])->assertOk();

        $this->postJson('/api/login', [
            'email' => 'sokha.updated@gmail.com',
            'password' => 'newpass123',
        ])->assertOk()->assertJsonPath('success', true);

        // Delete
        $this->deleteJson("/api/users/{$userId}")
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('user_login', ['id' => $userId]);
        $this->assertNull(User::find($userId));
    }
}

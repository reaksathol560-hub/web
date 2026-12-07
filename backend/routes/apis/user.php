<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\user_loginController;


Route::get('/users', [user_loginController::class, 'index']);
Route::get('/users/{id}', [user_loginController::class, 'show']);
Route::post('/users', [user_loginController::class, 'store']);
Route::put('/users/{id}', [user_loginController::class , 'update']);
Route::delete('/users/{id}', [user_loginController::class , 'destroy']);

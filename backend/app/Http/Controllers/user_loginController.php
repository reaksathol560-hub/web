<?php

namespace App\Http\Controllers;

use App\Models\User; // 1. Added Model Import
use Illuminate\Http\Request;

class user_loginController extends Controller
{
    
    public function index(Request $request)
    {
        $search = $request->input('search');

        $sortBy = $request->query('sortBy', 'id');

        $sortDir = $request->query('sortDir','asc' );

        // limit data
        $limit = $request->query('limit',10);


        $user_login = User::when($search, function ($query, $search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        })
            
            //sort data
            ->orderBy($sortBy, $sortDir)
            //limit data
            ->paginate($limit);
            //for search
            // ->get(); 

        // $user_login->appends($request->all());
        return $user_login;
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:user_login,email',
            'password' => 'required|string|min:6',
            'role' => 'sometimes|in:admin,staff',
        ]);

        $user_login = User::create($validated);

        return $user_login;
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return User::findOrFail($id);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validate = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255|unique:user_login,email,' . $id,
            'password' => 'sometimes|nullable|string|min:6',
            'role' => 'sometimes|required|in:admin,staff',
        ]);

        if (empty($validate['password'])) {
            unset($validate['password']);
        }

        $user_login = User::findOrFail($id);
        $user_login->update($validate);
        return $user_login;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        User::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted',
        ]);
    }
}
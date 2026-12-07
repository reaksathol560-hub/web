<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Payment;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(request $request)
    {
        $search = $request->input('search');
        

        //dynamic
        $sortBy = $request->input('sortBy') ?: 'id';
        $sortDir = $request->input('sortDir') ?: 'desc';

        $limit = $request->query('limit', 10);

        $payments = Payment::with('order')
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('transaction_id', 'LIKE', "%{$search}%")
                        ->orWhere('payment_method', 'LIKE', "%{$search}%")
                        ->orWhere('payment_status', 'LIKE', "%{$search}%");

                    if (is_numeric(ltrim($search, '#'))) {
                        $num = (int) ltrim($search, '#');
                        $q->orWhere('order_id', $num)->orWhere('id', $num);
                    }
                });
            })
            ->orderBy($sortBy, $sortDir)
            // ->get();
            ->paginate($limit);

        return response()->json($payments);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return response()->json([
            'message' => 'Create a new payment'
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'required|in:Cash,ABA,ACLEDA,KHQR',
            'payment_status' => 'required|in:Pending,Completed,Failed',
            'transaction_id' => 'nullable|string|max:255',
            'paid_at' => 'nullable|date',
        ]);
        if (empty($validated['transaction_id'])) {
            $validated['transaction_id'] = Payment::generateTransactionId($validated['payment_method']);
        }
        if ($validated['payment_status'] === 'Completed' && empty($validated['paid_at'])) {
            $validated['paid_at'] = now();
        }
        $payment = Payment::create($validated);
        $this->syncOrderPaymentStatus($payment);
        $payment->load('order');
        return response()->json([
            'message' => 'Payment created successfully',
            'payment' => $payment
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $payment = Payment::with('order')->find($id);
        if (!$payment) {
            return response()->json([
                'message' => 'Payment not found'

            ], 404);
        }
        return response()->json([
            'message' => 'Payment found',
            'payment' => $payment
        ]);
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
        $validated = $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'required|in:Cash,ABA,ACLEDA,KHQR',
            'payment_status' => 'required|in:Pending,Completed,Failed',
            'transaction_id' => 'nullable|string|max:255',
            'paid_at' => 'nullable|date',
        ]);
        $payment = Payment::find($id);
        if (!$payment) {
            return response()->json([
                'message' => 'Payment not found'
            ], 404);
        }
        if ($validated['payment_status'] === 'Completed' && empty($validated['paid_at']) && !$payment->paid_at) {
            $validated['paid_at'] = now();
        }
        $payment->update($validated);
        $this->syncOrderPaymentStatus($payment);
        $payment->load('order');
        return response()->json([
            'message' => 'Payment updated successfully',
            'payment' => $payment
        ]);
    }

    /**
     * Keep the parent order's payment_status aligned with this payment.
     */
    private function syncOrderPaymentStatus(Payment $payment): void
    {
        $orderStatusMap = [
            'Completed' => 'Paid',
            'Pending' => 'Pending',
            'Failed' => 'Unpaid',
        ];
        if (isset($orderStatusMap[$payment->payment_status]) && $payment->order) {
            $payment->order->update(['payment_status' => $orderStatusMap[$payment->payment_status]]);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $payment = Payment::find($id);
        if (!$payment) {
            return response()->json([
                'message' => 'Payment not found'
            ], 404);
        }
        $payment->delete();
        return response()->json([
            'message' => 'Payment deleted successfully'
        ]);
    }
}

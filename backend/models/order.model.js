import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    image: String,
    totalPrice: {
        type: Number,
        required: true
    }
});

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        items: [orderItemSchema],
        totalAmount: {
            type: Number,
            required: true
        },
        // Payment status - set by the payment controller (Khalti flow)
        status: {
            type: String,
            enum: ["pending", "completed", "failed"],
            default: "pending"
        },
        // Fulfillment status - entirely admin-controlled, independent of
        // payment. Stays "pending" even after Khalti confirms payment;
        // admin manually advances this as the order is processed/delivered.
        orderStatus: {
            type: String,
            enum: ["pending", "processing", "delivered", "cancelled"],
            default: "pending"
        },
        paymentMethod: {
            type: String,
            default: "khalti"
        },
        pidx: {
            type: String,
            index: true
        },
        transactionId: String,
        purchaseOrderId: String
    },
    { timestamps: true }
);

export const Order =
    mongoose.models.Order || mongoose.model("Order", orderSchema);
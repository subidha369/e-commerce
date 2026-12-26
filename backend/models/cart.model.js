import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Ensures one cart per user
    },
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        name: {
            type: String,
            required: true
        },
        image: String,
        totalPrice: {
            type: Number,
            default: 0
        }
    }],
    totalAmount: {
        type: Number,
        default: 0
    },
    totalItems: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

cartSchema.pre('save', function() {
    this.updatedAt = Date.now();

    if (this.items && this.items.length > 0) {
        this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);

        this.items.forEach(item => {
            item.totalPrice = item.price * item.quantity;
        });

        this.totalAmount = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    } else {
        this.totalItems = 0;
        this.totalAmount = 0;
    }
    // no next() needed — since this is synchronous, just let it return
});
// Method to add item to cart
cartSchema.methods.addItem = async function(productId, quantity, price, name, image) {
    // Check if product already exists in cart
    const existingItem = this.items.find(item => 
        item.productId.toString() === productId.toString()
    );

    if (existingItem) {
        // Update quantity
        existingItem.quantity += quantity;
        existingItem.totalPrice = existingItem.price * existingItem.quantity;
    } else {
        // Add new item
        this.items.push({
            productId,
            quantity,
            price,
            name,
            image,
            totalPrice: price * quantity
        });
    }

    // Save will trigger the pre-save hook to update totals
    await this.save();
    return this;
};

// Method to remove item from cart
cartSchema.methods.removeItem = async function(productId) {
    this.items = this.items.filter(item => 
        item.productId.toString() !== productId.toString()
    );
    await this.save();
    return this;
};

// Method to clear cart
cartSchema.methods.clearCart = async function() {
    this.items = [];
    this.totalAmount = 0;
    this.totalItems = 0;
    await this.save();
    return this;
};

const Cart = mongoose.model('Cart', cartSchema);
export { Cart };
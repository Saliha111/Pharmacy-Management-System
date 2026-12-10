const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    customerEmail: String,
    shippingDetails: {
        fullName: String,
        phone: String,
        address: String,
        city: String
    },
    medicines: [
        {
            medicineName: String,
            price: Number,
            quantity: Number
        }
    ],
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: "Pending"
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
});

const OrderModel = mongoose.model("orders", OrderSchema);
module.exports = OrderModel;
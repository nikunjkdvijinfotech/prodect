const mongoose = require("mongoose");


const paymentSchema = mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "oder",
        required: true,
    },
    receiptNo: {
        type: String,
        required: true,
        unique: true,
    },
    stripeSessionId: {
        type: String,
        required: true,
        unique: true,
    },
    transactionId: {
        type: String,
    },
    refundId: {
        type: String,
    },
    amount: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["pending","paid", "failed", "refunded"],
        default: "pending",
    },
},{timestamps:true})

const paymentModel = mongoose.model("payment", paymentSchema)

module.exports = paymentModel
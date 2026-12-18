const mongoose = require("mongoose");


const paymentSchema = mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        require: true,
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: oder,
        require: true,
    },

    receiptNo: {
        type: String,
        require: true,
        unique: true,
    },
    payId: {
        type: String,
        required: true,
        unique: true
    },
    stripeSessionId: {
        type: String,
        required: true,
        unique: true,
    },
    transactionId: {
        type: String,
    },
    amount: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ["paid", "failed", "refunded"],
        default: "paid",
    },
},{timestamps:true})

const paymentModel = mongoose.model("payment", paymentSchema)

module.exports = paymentModel
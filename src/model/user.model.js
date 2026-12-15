const mongoose = require("mongoose")


const userShema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,

    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    phone: {
        type: String,
        required: true,
    },
    status: {
        type: Boolean,
        default: true
    },
    otp: {
        type: String
    },
    resetOtpExpire: {
        type: Date
    },

    resetToken: {
        type: String
    }

})

const userModel = mongoose.model("user", userShema);

module.exports = userModel;
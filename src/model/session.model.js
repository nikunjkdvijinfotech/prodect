const mongoose = require("mongoose")

const sessionSchema = new mongoose.Schema({
    userid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        require: true
    },
    token: {
        type: String,
        required: true
    },
    refreshToken: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }
    },
}, { timestamps: true })


const sessionModel = mongoose.model("session", sessionSchema);

module.exports = sessionModel
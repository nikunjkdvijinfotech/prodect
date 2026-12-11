const mongoose = require("mongoose")

const categorySchema = mongoose.Schema({

    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    displayName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }

})
const categorytModel = mongoose.model("category", categorySchema)

module.exports = categorytModel;


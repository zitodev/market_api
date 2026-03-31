const mongoose = require('mongoose');


const productSchema = new mongoose.Schema({
    productName:{
        type: String,
        required: true
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    price:{
        type: Number,
        required: true
    },
    description:{
        type: String,
        required: true
    },
    image:{
        type: String
    },
    location:{
        type: String,
        required: true
    },
    discountPrice:{
        type: Number
    }
})

module.exports = mongoose.model("Product", productSchema)
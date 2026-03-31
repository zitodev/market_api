const mongoose =  require('mongoose');

const cartSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    items:[{
        _id: false,
        product:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        },
        quantity: {
            type: Number, 
            default: 1
        }
    }],
    totalAmount: {
        type: Number,
        default: 0
    }
})

module.exports = mongoose.model("Cart", cartSchema)
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    passport:{
        type: String
    },
    password: {
        type: String,
        required: true
    },
    confirmPassword:{
        type: String
    },
    passwordResetToken:{
        type: String
    },
    passwordResetExpire:{
        type: Date
    },
    role:{
        type: String,
        enum:['admin', 'seller', 'customer'],
        default: 'customer'
    },
    isVerfied:{
        type: Boolean,
        defualt: false
    },
    emailVerificationToken: {type: String},
    emailVerificationExpire: {type: Date},
    loginAttempts: {
        type: Number,
        default: 0
    },
    lockUntil: {type: Date}

})

userSchema.methods.isLocked = function(){
    return !!(this.lockUntil && this.lockUntil > Date.now())
}

module.exports = mongoose.model("User", userSchema)
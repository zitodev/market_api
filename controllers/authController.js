const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const generateToken = require('../utility/generateToken')


const registerUser = async(req, res)=>{
    try {
        const {name, email, password, confirmPassword, role} = req.body;
        if(!name || !email || !password || !confirmPassword || !role){
            return res.status(400).json({message: "Please provide all fields"})
        }
        if(password !== confirmPassword){
            return res.status(400).json({
                message: "password didn't match!"
            })
        }
        const userExists = await User.findOne({email});
        if(userExists){
            return res.status(400).json({message: "User already exists"})
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = new User({
            name,
            email,
            password: hashedPassword,
            passport: req.file?`/uploads/${req.file.filename}` : null,
            role
        });

        const emailToken =  crypto.randomBytes(32).toString("hex");

        const hashToken = crypto
        .createHash("sha256")
        .update(emailToken)
        .digest("hex");

        user.emailVerificationToken = hashToken;
        user.emailVerificationExpire = Date.now() + 30 * 60 * 1000;
        user.confirmPassword = undefined;
        await user.save();
        if(user){
            res.status(201).json({
                _id: user._id,
                name: user.name,
                role: user.role,
                emailToken
            })
        }else{
            res.status(400).json({message: "Invalid user data"})
        }
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

const loginUser = async(req, res)=>{
    try {
        const MAX_LOGIN_ATTEMPTS = 5;
        const LOCK_TIME = 10 * 60 * 1000;

        const {email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({message: "Please provide all fields"})
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message: "Invalid credentials"})
        }
        if(!user.isVerfied){
            return res.status(400).json({
                message: "please verify your email with the link sent to you"
            })
        }
        if(user.isLocked()){
            return res.status(403).json({
                message: "Account Locked"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            user.loginAttempts += 1;
            if(user.loginAttempts >= MAX_LOGIN_ATTEMPTS){
                user.lockUntil = Date.now() + LOCK_TIME
            }
            await user.save()

            return res.status(400).json({message: "Invalid credentials"})
        }
        const accessToken = generateToken.accessToken(user._id);
        const refreshToken = generateToken.refreshToken(user._id);


        res.cookie("accessToken", accessToken,{
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 10 * 60 * 1000
        });


        res.cookie("refreshToken", refreshToken,{
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        user.loginAttempts = 0;
        user.lockUntil = undefined
        await user.save();

        res.status(200).json({
            message: "Login successful",
            _id: user._id,
            name: user.name,
            role: user.role
        })
    } catch (error) {
        res.status(500).json({message: error.message})
    }   
};

const verifiedEmail = async (req, res)=>{
    try{
        const token = req.params.token;

        const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpire: {$gt: Date.now()}
        })
        if(!user){
            return res.status(402).json({
                message: "link has expired"
            })
        }

        user.isVerfied = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpire = undefined;

        await user.save();

        res.status(201).json({
            message: "email verified successfully"
        })

    }catch(err){
        return res.status(500).json({
            message: err.message
        })
    }
}

const resendEmailVerifiedToken = async(req, res)=>{
    try{
        const {email} = req.body;

        const user = await User.findOne({email});
        if(!user.isVerfied){
            const emailToken =  crypto.randomBytes(32).toString("hex");

            const hashToken = crypto
            .createHash("sha256")
            .update(emailToken)
            .digest("hex");

            user.emailVerificationToken = hashToken;
            user.emailVerificationExpire = Date.now() + 30 * 60 * 1000;
            await user.save();

            res.status(201).json({
                emailToken
            })
        }
        
    }catch(err){
        return res.status(500).json({
            message: err.message
        })
    }
}

const forgotPassword = async(req, res)=>{
    try {
        const {email} = req.body;
        if(!email){
            return res.status(400).json({message: "Please provide email"})
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message: "User not found"})
        }
        const resetToken = crypto.randomBytes(20).toString('hex');

        const hashedToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

        user.passwordResetToken = hashedToken;
        user.passwordResetExpire = Date.now() + 10 * 60 * 1000;

        await user.save();

        res.status(200).json({
            message: "Password reset token generated",
             resetToken})
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

const resetPassword = async(req, res)=>{
    try {
        const resetToken = req.params.resetToken;

        const hashedToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpire: {$gt: Date.now()}
        })
        if(!user){
            return res.status(400).json({message: "Invalid or expired token"})
        }
        const {password} = req.body;
        if(!password){
            return res.status(400).json({message: "Please provide new password"})
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user.password = hashedPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpire = undefined;

        await user.save();

        res.status(200).json({
            message: "Password reset successful"})

    } catch (error) {
        res.status(500).json({message: error.message})
    }
};

const getUsers = async (req, res)=>{
    const users = await User.find().select("-password -emailVerificationToken -emailVerificationExpire -passwordResetToken -passwordResetExpire -loginAttempts -lockUntil -_id -isVerfied");
    if(!users){
        return res.status(404).json({
            message: "No user found"
        })
    }
    res.status(200).json({
        message: "User Details",
        users
    })
}

const getUser = async(req, res)=>{
    try {
        const user = await User.findOne({_id: req.userInfo.id}).select("-password -emailVerificationToken -emailVerificationExpire -passwordResetToken -passwordResetExpire -loginAttempts -lockUntil -isVerfied -_id");
        if(!user){
            return res.status(404).json({message: "no user found"})
        }

        res.status(200).json({
            message:"user profile",
            user
        })
    }catch(err){
        return res.status(500).json({message: err.message})
    }
}

const getUserById = async (req, res, next) => {

  const user = await User.findById(req.params.id).select("-password -emailVerificationToken -emailVerificationExpire -passwordResetToken -passwordResetExpire -loginAttempts -lockUntil -isVerfied -_id");
  console.log(user);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    return next(error);
  }

  res.json(user);

};



module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    verifiedEmail,
    resendEmailVerifiedToken,
    getUsers,
    getUser,
    getUserById
    
}

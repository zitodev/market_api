const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');
const loginLimiter = require('../config/rateLimit');
const {
    registerUser, 
    loginUser, 
    forgotPassword, 
    resetPassword,
    verifiedEmail,
    resendEmailVerifiedToken,
    getUsers,
    getUser,
    getUserById
} = require('../controllers/authController');
const {auth, refreshToken, logout} = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/authorize')


router.post('/register', upload.single('passport'),registerUser);
router.get('/verify-email/:token', verifiedEmail);

/** * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     description: Login user and return authentication cookie
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 *
 */
router.post('/login', loginLimiter, loginUser);

/** 
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Get user profile
 *     description: Return logged in user profile
 *     responses:
 *       200:
 *         description: User profile returned
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error

 */
router.get('/profile', auth, getUser)
router.get('/profile/:id',  getUserById)
router.get('/users-profile', auth, authorize("admin"), getUsers)
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:resetToken', resetPassword);
router.post('/resend-email-token', resendEmailVerifiedToken);

/** 
 * @swagger
 * /api/auth/logout:
 *   get:
 *     summary: User logout
 *     description: Logout user and invalidate authentication cookie
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error

 */
router.get('/logout', logout)


module.exports = router;



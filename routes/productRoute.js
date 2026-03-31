const express = require('express');
const router = express.Router();
const {auth} = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const authorize = require('../middlewares/authorize');

const {
    createProduct,
    searchProducts,
    updateProduct,
    deleteProduct,
    addToCart,
    getCart,
    updateCartItem,
    removeFromCart,
    getProduct,
    checkout
} = require('../controllers/productController');


/** 
 * @swagger
 * /api/products/create-product:
 *   post:
 *    summary: Create a new product
 *    description: Create a new product with optional image upload
 *    requestBody:
 *      required: true
 *      content:
 *        multipart/form-data:
 *          schema:
 *            type: object
 *            properties:
 *              productName:
 *                type: string
 *              description:
 *                type: string
 *              price:
 *                type: number
 *              image:
 *                type: string
 *                format: binary
 *    responses:
 *      200:
 *        description: Product created successfully
 *      400:
 *        description: Bad request
 *      500:
 *        description: Server error
 */
router.post('/create-product', auth, authorize("admin", "seller"), upload.single('image'), createProduct);

/** 
 * @swagger
 * /api/products/add-to-cart:
 *   post:
 *     summary: Add product to cart
 *     description: Add a product to the user's shopping cart
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *     responses:
 *       200:
 *         description: Product added to cart successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error

 */
router.get('/my-product', auth, getProduct)
router.post('/add-to-cart', auth, addToCart);

/**
 * @swagger
 * /api/products/search:
 *   get:
 *     summary: Search products
 *     description: Search for products based on query parameters
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Products found successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
router.get('/', searchProducts);
router.get('/cart', auth, getCart);
router.post('/checkout', auth, checkout);
router.delete('/remove-from-cart/:productId', auth, removeFromCart);
router.put('/update-cart', auth, updateCartItem);
router.put('/update/:id', auth, authorize("admin", "seller"), updateProduct);
router.delete('/delete/:id', auth, authorize("admin", "seller"), deleteProduct);

module.exports = router;

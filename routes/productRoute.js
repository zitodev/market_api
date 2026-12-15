const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const authorize = require("../middlewares/authorize");

const {
  createProduct,
  //searchProducts,
  updateProduct,
  deleteProduct,
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  getProduct,
  checkout,
  getOrders,
} = require("../controllers/productController");

router.post(
  "/create-product",
  auth,
  authorize("admin", "seller"),
  upload.single("image"),
  createProduct,
);

router.get("/my-product", auth, getProduct);
router.get("/get-orders", auth, authorize("admin"), getOrders);
router.post("/add-to-cart", auth, addToCart);

// router.get('/', searchProducts);
router.get("/cart", auth, getCart);
router.post("/checkout", auth, checkout);
router.delete("/remove-from-cart/:productId", auth, removeFromCart);
router.put("/update-cart", auth, updateCartItem);
router.put("/update/:id", auth, authorize("admin", "seller"), updateProduct);
router.delete("/delete/:id", auth, authorize("admin", "seller"), deleteProduct);

module.exports = router;

const Product = require("../models/productsModel");
const User = require("../models/userModel");
const Cart = require("../models/cart");
const Order = require("../models/order");
const mongoose = require("mongoose");

const createProduct = async (req, res) => {
  try {
    const { productName, price, location, description } = req.body;

    // Validate required fields
    if (
      !productName?.trim() ||
      !description?.trim() ||
      !location?.trim() ||
      price === undefined ||
      price === ""
    ) {
      return res.status(400).json({
        message: "Please provide all required fields.",
      });
    }

    // Validate price
    const productPrice = Number(price);

    if (!Number.isFinite(productPrice) || productPrice <= 0) {
      return res.status(400).json({
        message: "Please enter a valid product price.",
      });
    }

    // Create product
    const product = new Product({
      productName: productName.trim(),
      price: productPrice,
      location: location.trim(),
      description: description.trim(),
      createdBy: req.userInfo.id,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });

    await product.save();

    const populatedProduct = await product.populate("createdBy", "name email");

    return res.status(201).json({
      message: "Product added successfully.",
      product: populatedProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);

    return res.status(500).json({
      message: "Unable to create product.",
      error: error.message,
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const product = await Product.find().skip(skip).limit(limit);

    const total = await Product.countDocuments();

    res.status(200).json({
      total,
      page,
      pages: Math.ceil(total / limit),
      product,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// const searchProducts = async(req, res)=>{
//     try {
//         if(req.query.search){
//             const products = await Product.find({productName: {$regex: req.query.search, $options: 'i'}})
//             .populate('createdBy', 'name-_id');
//             res.status(200).json(products)
//         }else{
//             res.status(400).json({message: "Please provide a search query"})
//         }
//     } catch (error) {
//       return res.status(500).json({message: error.message})
//     }
// }

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { discountPrice } = req.body;
    if (!discountPrice) {
      return res.status(400).json({ message: "Please provide all fields" });
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(400).json({ message: "Product not found" });
    }
    if (product.createdBy.toString() !== req.userInfo.id.toString()) {
      return res
        .status(401)
        .json({ message: "You can only modify your own product" });
    }
    const discount = (discountPrice / 100) * product.price;
    product.discountPrice = product.price - discount;
    await product.save();

    const populatedProduct = await product.populate("createdBy", "name");

    res.status(200).json({
      message: "Product updated",
      populatedProduct,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(400).json({ message: "Product not found" });
    }
    if (product.createdBy.toString() !== req.userInfo.id.toString()) {
      return res.status(401).json({
        message: "Unauthorized, you can only delete products created by you",
      });
    }
    await product.deleteOne();

    res.status(200).json({ message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Valid product ID is required",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let cart = await Cart.findOne({
      user: req.userInfo.id,
    });

    if (!cart) {
      cart = new Cart({
        user: req.userInfo.id,
        items: [],
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
      });
    }

    await cart.save();

    await cart.populate("items.product", "productName price");

    const totalAmount = cart.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    cart.totalAmount = totalAmount;
    await cart.save();

    return res.status(200).json({
      message: "Product added to cart successfully",
      cart,
    });
  } catch (err) {
    console.error("Add to cart error:", err);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.userInfo.id })
    .populate("user", "name email")
    .populate("items.product", "productName price");

  if (!cart) {
    return res.json({ message: "Cart is empty" });
  }

  res.json(cart);
};

const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const cart = await Cart.findOne({
      user: req.userInfo.id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        message: "Product not in cart",
      });
    }

    cart.items[itemIndex].quantity = quantity;

    await cart.populate("items.product", "price productName");

    cart.totalAmount = cart.items.reduce((sum, item) => {
      return sum + (item.product?.price || 0) * item.quantity;
    }, 0);

    await cart.save();

    return res.json({
      message: "Cart updated successfully",
      cart,
    });
  } catch (err) {
    console.error("Update cart error:", err);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const cart = await Cart.findOne({
      user: req.userInfo.id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    await cart.populate("items.product", "price productName");

    cart.totalAmount = cart.items.reduce((sum, item) => {
      return sum + (item.product?.price || 0) * item.quantity;
    }, 0);

    await cart.save();

    return res.json({
      message: "Product removed successfully",
      cart,
    });
  } catch (err) {
    console.error("Remove cart error:", err);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

const checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userInfo.id }).populate(
      "items.product",
      "price productName",
    );
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }
    const order = new Order({
      user: req.userInfo.id,
      items: cart.items.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
      })),
      totalAmount: cart.totalAmount,
    });
    await order.save();
    order.status = "delivered";
    order.paymentStatus = "paid";
    await order.save();
    await Cart.findOneAndDelete({ user: req.userInfo.id });

    const populatedOrder = await Order.findById(order._id)
      .populate("user", "name email-_id")
      .populate("items.product", "productName price");

    res.json({ message: "Checkout successful", order: populatedOrder });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

const getOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const order = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "productName price")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments();

    res.status(200).json({
      total,
      page,
      pages: Math.ceil(total / limit),
      order,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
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
};

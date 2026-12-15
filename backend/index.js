const express = require("express");
const axios = require("axios");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const Razorpay = require("razorpay");
require("dotenv").config();
const { v4: uuidv4 } = require('uuid'); // Import UUID for unique order IDs
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');


const app = express();
const port = process.env.PORT;

// Middleware
app.use(express.json());
app.use(cors({
    origin: [
        process.env.CLIENT_URL,  // Allow frontend
        process.env.ADMIN_URL   // Allow admin
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,  // Allow cookies if necessary
}));

// Authentication Middleware
const fetchUser = (req, res, next) => {
    const token = req.header("auth-token");
    if (!token) {
        return res.status(401).json({ error: "Access denied" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;  // Attach user information to the request object
        next();  // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("Error verifying token:", error);
        res.status(401).json({ error: "Invalid token" });
    }
};

// Email Configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASS  // Your app password
    }
});

// API Route to Handle Subscription
app.post('/subscribe', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Email is required' });
    }

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: '🎉 Welcome to the FashionMart Family!',
            text: `Hey there! 👋

We’re absolutely thrilled to have you on board! 🎊 Your subscription to FashionMart’s newsletter means you’ll be the first to know about exclusive deals, trend alerts, and special discounts—straight to your inbox! 

✨ What to Expect?  
- 🔥 Sneak peeks at our latest collections  
- 💸 Special discounts just for subscribers  
- 🎁 Surprise giveaways & early access to sales  

We promise to keep things exciting and spam-free! If you ever have questions or just want to say hi, feel free to reply—we’d love to hear from you.  

Stay stylish,  
The FashionMart Team 👗✨`
        });

        return res.status(200).json({ message: "Subscription successful! You'll be notified." });
    } catch (error) {
        console.error('Error sending email:', error);
        return res.status(500).json({ message: 'Failed to send email. Please try again.' });
    }
});

// Send Order Confirmation Email
app.post("/send-confirmation-email", async (req, res) => {
    const { email, orderId, totalCost, items } = req.body;

    if (!email || !orderId || !totalCost || !items) {
        return res.status(400).json({ message: "Missing required order details." });
    }

    // Format order items into a readable string
    const orderItems = items.map(item => `• ${item.itemId} (Qty: ${item.quantity})`).join("\n");

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "🎉 Your Order is Confirmed! (FashionMart)",
        text: `Hey there! 👋

Thank you for shopping with us! Your order has been confirmed. 🛍️

🆔 Order ID: ${orderId}
💰 Total Cost: ₹${totalCost}
📦 Items Ordered:
${orderItems}

Your order is now being processed, and we’ll notify you when it ships. 🚚💨 

Stay stylish,  
The FashionMart Team 👗✨
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: "Order confirmation email sent!" });
    } catch (error) {
        console.error("Error sending order confirmation email:", error);
        res.status(500).json({ message: "Failed to send email." });
    }
});



// Fetch all orders (Auth Required)
app.get("/admin/orders", async (req, res) => {
    try {
        const orders = await Order.find().populate("userId", "email name");
        res.json(orders);
    } catch (error) {
        console.error("Error fetching orders:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Update order status (Auth Required)
app.put("/admin/orders/:orderId", async (req, res) => {
    try {
        const { status } = req.body;
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.orderId,
            { status },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({ error: "Order not found" });
        }

        res.json({ message: "Order status updated", updatedOrder });
    } catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Delete order (Auth Required)
app.delete("/admin/orders/:orderId", async (req, res) => {
    try {
        const deletedOrder = await Order.findByIdAndDelete(req.params.orderId);
        if (!deletedOrder) {
            return res.status(404).json({ error: "Order not found" });
        }

        res.json({ message: "Order deleted successfully" });
    } catch (error) {
        console.error("Error deleting order:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Admin Model
const AdminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const Admin = mongoose.model("Admin", AdminSchema);

// Function to Create Default Admin
const createDefaultAdmin = async () => {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
        console.error("❌ ADMIN_EMAIL or ADMIN_PASSWORD entered wrong");
        return;
    }

    const existingAdmin = await Admin.findOne({ email: adminEmail });

    if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await Admin.create({ email: adminEmail, password: hashedPassword });
        console.log(`Default admin created: ${adminEmail} / (hidden password)`);
    }
};

// Admin Login Route
app.post("/admin/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const admin = await Admin.findOne({ email });
        if (!admin) return res.status(400).json({ error: "Admin not found" });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.json({ token });

    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("Failed to connect to MongoDB:", err));

// Routes
app.get("/", (req, res) => res.send("Express App is Running"));

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET,
});

// Cloudinary Storage for Multer
const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'ecommerce-products',
        allowed_formats: ['jpg', 'jpeg', 'png'],
    },
});
const upload = multer({ storage });

// Product Schema
const Product = mongoose.model("Product", {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true }, // Cloudinary URL
    category: { type: String, required: true },
    new_price: { type: Number, required: true },
    old_price: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    available: { type: Boolean, default: true },
});

// Image Upload Endpoint
app.post("/upload", upload.single('product'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: 0, message: "No file uploaded." });
        }
        res.json({ success: 1, image_url: req.file.path });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ success: 0, message: "Image upload failed" });
    }
});

// Add Product Endpoint
app.post('/addproduct', async (req, res) => {
    try {
        let id = await Product.countDocuments() + 1;

        const product = new Product({
            id,
            name: req.body.name,
            image: req.body.image, // Cloudinary URL
            category: req.body.category,
            new_price: req.body.new_price,
            old_price: req.body.old_price,
        });

        await product.save();
        res.json({ success: true, product });
    } catch (error) {
        console.error("Error adding product:", error);
        res.status(500).json({ error: "Error adding product" });
    }
});

// Remove Product Endpoint
app.post('/removeproduct', async (req, res) => {
    try {
        const product = await Product.findById(req.body.id);
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        // Extract Cloudinary public_id from image URL
        const imageUrl = product.image;
        const publicId = imageUrl.split('/').slice(-2).join('/').split('.')[0];

        // Delete image from Cloudinary
        await cloudinary.uploader.destroy(publicId);

        // Delete product from database
        await Product.findByIdAndDelete(req.body.id);

        res.json({ success: true, message: "Product and image deleted successfully" });
    } catch (error) {
        console.error("Error removing product:", error);
        res.status(500).json({ error: "Error removing product" });
    }
});


// Get All Products Endpoint
app.get('/allproducts', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: "Error fetching products" });
    }
});


// ==========================================
// FASHIONMART TEXT PRODUCT SEARCH API
// ==========================================

app.get("/search", async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();

        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Please enter a product name or keyword."
            });
        }

        if (query.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Search query is too long."
            });
        }

        // Escape special regex characters entered by users
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escapedQuery, "i");

        const products = await Product.find({
            available: true,
            $or: [
                { name: searchRegex },
                { category: searchRegex }
            ]
        }).sort({ date: -1 });

        return res.status(200).json({
            success: true,
            query,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Text Search Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to search products. Please try again."
        });
    }
});

// New Collections Endpoint
app.get('/newcollections', async (req, res) => {
    try {
        const products = await Product.find({});
        const newCollection = products.slice(-12);
        res.json(newCollection);
        console.log("NewCollections Fetched");
    } catch (error) {
        res.status(500).json({ error: "Error fetching collections" });
    }
});

// Popular in Women Endpoint
app.get('/popularinwomen', async (req, res) => {
    try {
        // Fetch random products from the 'women' category
        const popularInWomen = await Product.aggregate([
            { $match: { category: "women" } }, // Filter by category
            { $sample: { size: 4 } } // Randomly select 4 products
        ]);
        
        res.json(popularInWomen);
        console.log("Random Popular in Women Fetched");
    } catch (error) {
        res.status(500).json({ error: "Error fetching popular items" });
    }
});

// Popular in Men Endpoint
app.get('/popularinmen', async (req, res) => {
    try {
        // Fetch 4 random products from the 'men' category
        const popularInMen = await Product.aggregate([
            { $match: { category: "men" } },  // Filter by category
            { $sample: { size: 4 } }  // Randomly select 4 products
        ]);
        
        res.json(popularInMen);
        console.log("Random Popular in Men Fetched");
    } catch (error) {
        res.status(500).json({ error: "Error fetching popular items in Men" });
    }
});

// Popular in Kids Endpoint
app.get('/popularinkids', async (req, res) => {
    try {
        // Fetch 4 random products from the 'kid' category
        const popularInKids = await Product.aggregate([
            { $match: { category: "kid" } },  // Filter by category
            { $sample: { size: 4 } }  // Randomly select 4 products
        ]);

        res.json(popularInKids);
        console.log("Random Popular in Kids Fetched");
    } catch (error) {
        res.status(500).json({ error: "Error fetching popular items in Kids" });
    }
});


// Razorpay Setup
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order
app.post('/razorpay/order', async (req, res) => {
    try {
        const { amount, currency, items } = req.body;
        console.log("Items in order:", items);

        const convertedAmount = Math.round(parseFloat(amount) * 100);
        if (isNaN(convertedAmount) || convertedAmount <= 0) {
            return res.status(400).json({ error: "Invalid amount" });
        }

        const options = { amount: convertedAmount, currency };
        console.log("Creating Razorpay order with options:", options);

        const order = await razorpay.orders.create(options);
        res.json({ orderId: order.id, amount: order.amount / 100, currency: order.currency, items });
    } catch (error) {
        console.error("Error creating Razorpay order:", error);
        res.status(500).json({ error: error?.error?.description || "Error creating Razorpay order" });
    }
});

const crypto = require('crypto');

// Backend route to verify payment
app.post('/razorpay/payment/verify', async (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

  try {
    // Fetch the order from Razorpay using the order_id
    const order = await razorpay.orders.fetch(razorpay_order_id);

    // Generate the expected signature using the secret key
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET) // Razorpay secret key
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    // Compare the generated signature with the received signature
    if (generated_signature === razorpay_signature) {
      res.json({ status: 'ok' });
    } else {
      res.status(400).json({ status: 'error', message: 'Signature verification failed' });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ status: 'error', message: 'Payment verification failed' });
  }
});

// User Schema
const Users = mongoose.model("Users", new mongoose.Schema({
    name: { type: String },
    email: { type: String, unique: true },
    password: { type: String },
    cartData: [{
        itemId: { type: String, required: true },
        quantity: { type: Number, required: true, default: 1 },
        sizeOrAge: { type: String, required: true },
    }],
    date: { type: Date, default: Date.now },
}));


// ==========================================
// FASHIONMART AI RECOMMENDATION API
// ==========================================

app.get("/ai/recommendations", fetchUser, async (req, res) => {
    try {
        // Get logged-in user's MongoDB ID from JWT
        const userId = req.user.id;

        // Connect to Python FastAPI AI engine
        const aiResponse = await axios.get(
            `${process.env.AI_SERVICE_URL}/recommendations/${encodeURIComponent(userId)}`,
            {
                params: {
                    limit: 10
                },
                timeout: 15000
            }
        );

        const recommendations = aiResponse.data?.recommendations;

        if (!Array.isArray(recommendations)) {
            return res.status(502).json({
                success: false,
                message: "Invalid response from AI service"
            });
        }

        // Send recommendations to React frontend
        return res.status(200).json({
            success: true,
            userId,
            count: recommendations.length,
            recommendations
        });

    } catch (error) {
        console.error(
            "AI Recommendation Error:",
            error.response?.data || error.message
        );

        return res.status(503).json({
            success: false,
            message: "AI recommendation service is temporarily unavailable"
        });
    }
});

// Order Schema
const Order = mongoose.model("Order", new mongoose.Schema({
    orderId: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    deliveryInfo: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
    },
    paymentId: { type: String, required: true },
    totalCost: { type: Number, required: true },
    items: [{ itemId: Number, quantity: Number, sizeOrAge: String }],
    orderDate: { type: Date, default: Date.now },
    paymentDate: { type: Date, default: Date.now },
    status: { type: String, default: "Pending" },
}));


// ==========================================
// FASHIONMART PRODUCT ACTIVITY MODEL
// ==========================================

const ProductActivity = mongoose.model("ProductActivity", new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: true,
        index: true
    },
    productId: {
        type: Number,
        required: true,
        index: true
    },
    event: {
        type: String,
        enum: ["view", "click", "add_to_cart", "purchase"],
        required: true
    },
    sizeOrAge: {
        type: String,
        default: "N/A"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}));

ProductActivity.schema.index({ userId: 1, createdAt: -1 });


// ==========================================
// PRODUCT VIEW AND CLICK TRACKING API
// ==========================================

app.post("/ai/activity", fetchUser, async (req, res) => {
    try {
        const { productId, event } = req.body;

        const validEvents = ["view", "click"];

        if (!Number.isInteger(Number(productId)) || Number(productId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        if (!validEvents.includes(event)) {
            return res.status(400).json({
                success: false,
                message: "Invalid activity event"
            });
        }

        const product = await Product.findOne({
            id: Number(productId),
            available: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        await ProductActivity.create({
            userId: req.user.id,
            productId: Number(productId),
            event
        });

        return res.status(201).json({
            success: true,
            message: "Product activity recorded"
        });

    } catch (error) {
        console.error("Activity tracking error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not record product activity"
        });
    }
});



// Save order after payment verification
app.post("/saveorder", async (req, res) => {
    try {
        const {
            paymentId,
            deliveryInfo,
            totalCost,
            items,
            paymentDate
        } = req.body;

        console.log("Order Data to Save:", req.body);

        // Verify user authentication
        const token = req.header("auth-token");

        if (!token) {
            return res.status(401).json({
                error: "Access denied"
            });
        }

        const data = jwt.verify(token, process.env.JWT_SECRET);

        const user = await Users.findById(data.id);

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        // Check whether cart is empty
        if (!user.cartData || user.cartData.length === 0) {
            return res.status(400).json({
                error: "Cart is empty"
            });
        }

        // Validate order items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: "Invalid order items"
            });
        }

        // Verify products and format order items
        const formattedItems = await Promise.all(
            items.map(async ({ itemId, quantity, sizeOrAge }) => {
                const product = await Product.findOne({
                    id: Number(itemId),
                    available: true
                });

                if (!product) {
                    console.error(`Product with ID ${itemId} not found`);
                    return null;
                }

                return {
                    itemId: Number(itemId),
                    quantity: Number(quantity),
                    sizeOrAge: sizeOrAge || "N/A"
                };
            })
        );

        if (
            formattedItems.includes(null) ||
            formattedItems.some(item =>
                !Number.isInteger(item.quantity) || item.quantity < 1
            )
        ) {
            return res.status(400).json({
                error: "Invalid product or quantity in order"
            });
        }

        // Create order
        const order = new Order({
            orderId: uuidv4(),
            userId: user._id,
            paymentId,
            paymentDate,
            deliveryInfo,
            totalCost,
            items: formattedItems
        });

        // Save order to MongoDB
        await order.save();

        // ==========================================
        // RECORD PURCHASE ACTIVITY FOR AI
        // ==========================================

        try {
            await ProductActivity.insertMany(
                formattedItems.map(item => ({
                    userId: user._id,
                    productId: item.itemId,
                    event: "purchase",
                    sizeOrAge: item.sizeOrAge || "N/A"
                }))
            );

            console.log("Purchase activity recorded successfully");

        } catch (activityError) {
            console.error(
                "Purchase activity tracking error:",
                activityError
            );
        }

        // Clear user's cart after saving order
        user.cartData = [];
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Order saved successfully",
            order
        });

    } catch (error) {
        console.error("Error saving order:", error);

        return res.status(500).json({
            error: "Database error",
            details: error.message
        });
    }
});

// Fetch user's orders without middleware
app.get('/myorders', async (req, res) => {
    const token = req.header('auth-token');
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;

        // Fetch orders for the user
        const orders = await Order.find({ userId }).populate('userId');
        if (!orders || orders.length === 0) {
            return res.status(404).json({ error: 'No orders found' });
        }
        
        res.json(orders);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expired. Please log in again.' });
        }
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Error fetching orders' });
    }
});

// Signup Endpoint
app.post('/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if email is already registered
        const existingUser = await Users.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }

        // Validate email format (Gmail restriction)
        if (!email.endsWith("@gmail.com")) {
            return res.status(400).json({ error: "Only Gmail addresses are allowed." });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({ error: "Password must be at least 6 characters long." });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Initialize an empty cartData array (or predefined cart)
        let cartData = [];

        // Create and save new user
        const user = new Users({
            name: username,
            email: email,
            password: hashedPassword, // Store hashed password
            cartData: cartData,  // Store an empty cart
        });

        await user.save();

        // Generate JWT Token with Expiry
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

        res.json({ success: true, token });
    } catch (error) {
        console.error('Error during signup:', error);  // Log the error to console
        res.status(500).json({ error: "Error during signup" });
    }
});


// Login Endpoint
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user in database
        const user = await Users.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "User not found. Please sign up." });
        }

        // Compare password with hashed password in DB
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ error: "Incorrect password. Try again." });
        }

        // Generate JWT Token with Expiry
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });

        res.json({ success: true, token });
    } catch (error) {
        res.status(500).json({ error: "Error during login" });
    }
});


 // Add item to cart with AI activity tracking
app.post('/addtocart', fetchUser, async (req, res) => {
    const { itemId, sizeOrAge } = req.body;
    const userId = req.user.id;

    try {
        // Validate item ID
        const numericItemId = Number(itemId);

        if (!Number.isInteger(numericItemId) || numericItemId <= 0) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        // Find user
        const user = await Users.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Verify product exists and is available
        const product = await Product.findOne({
            id: numericItemId,
            available: true
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found or unavailable"
            });
        }

        // Ensure cartData exists
        if (!Array.isArray(user.cartData)) {
            user.cartData = [];
        }

        // Find cart item by product ID and size/age
        const cartItemIndex = user.cartData.findIndex(
            (item) =>
                Number(item.itemId) === numericItemId &&
                item.sizeOrAge === (sizeOrAge || "N/A")
        );

        if (cartItemIndex !== -1) {
            // Item already exists: increment quantity
            user.cartData[cartItemIndex].quantity += 1;
        } else {
            // Add new item to cart
            user.cartData.push({
                itemId: numericItemId,
                sizeOrAge: sizeOrAge || "N/A",
                quantity: 1
            });
        }

        // Save updated cart
        await user.save();

        // ==========================================
        // RECORD ADD-TO-CART ACTIVITY FOR AI
        // ==========================================

        try {
            await ProductActivity.create({
                userId: user._id,
                productId: numericItemId,
                event: "add_to_cart",
                sizeOrAge: sizeOrAge || "N/A"
            });

            console.log("Add-to-cart activity recorded:", numericItemId);

        } catch (activityError) {
            // Activity failure should not affect cart functionality
            console.error(
                "Cart activity tracking error:",
                activityError
            );
        }

        return res.status(200).json({
            success: true,
            message: "Item added to cart",
            cartData: user.cartData
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// Remove item from cart (reduce quantity)
app.post('/removefromcart', fetchUser, async (req, res) => {
    const { itemId, sizeOrAge } = req.body;
    const userId = req.user.id;

    try {
        const user = await Users.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const cartItem = user.cartData.find(
            (item) => item.itemId === itemId && item.sizeOrAge === sizeOrAge
        );

        if (cartItem && cartItem.quantity > 1) {
            // Reduce quantity if it's greater than 1
            cartItem.quantity -= 1;
        } else {
            // Remove item completely if quantity is 1 or 0
            user.cartData = user.cartData.filter(
                (item) => !(item.itemId === itemId && item.sizeOrAge === sizeOrAge)
            );
        }

        await user.save();
        res.status(200).json({ message: "Item removed from cart", cartData: user.cartData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete item from cart (completely remove)
app.post('/deletefromcart', fetchUser, async (req, res) => {
    const { itemId, sizeOrAge } = req.body;
    const userId = req.user.id;

    try {
        const user = await Users.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove item completely from the cart
        user.cartData = user.cartData.filter(
            (item) => !(item.itemId === itemId && item.sizeOrAge === sizeOrAge)
        );

        await user.save();
        res.status(200).json({ message: "Item deleted from cart", cartData: user.cartData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get cart items for the logged-in user
app.get('/getcart', fetchUser, async (req, res) => {
    const userId = req.user.id;

    try {
        // Find the user by the user ID (from the JWT token)
        const user = await Users.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Aggregate cart items by itemId and sizeOrAge
        const aggregatedCartItems = user.cartData.reduce((acc, item) => {
            // Find an existing item with the same itemId and sizeOrAge
            const existingItem = acc.find(
                (i) => i.itemId === item.itemId && i.sizeOrAge === item.sizeOrAge
            );

            if (existingItem) {
                // If the item already exists, increase the quantity
                existingItem.quantity += item.quantity;
            } else {
                // If the item doesn't exist, add it to the accumulator
                acc.push(item);
            }

            return acc;
        }, []);

        // Return the aggregated cart items for the logged-in user
        res.status(200).json({ cartItems: aggregatedCartItems });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

app.post('/clearcart', fetchUser, async (req, res) => {
    const userId = req.user.id;
  
    try {
      // Clear the cart data for the user in the database
      const user = await Users.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
  
      user.cartData = [];  // Empty the cart
      await user.save();   // Save the updated user
  
      res.status(200).json({ message: "Cart cleared successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error clearing cart" });
    }
  });  

// Start Server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

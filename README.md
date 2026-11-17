# FashionMart – MERN Stack E-Commerce Website

FashionMart is a full-stack, responsive fashion e-commerce web application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js). It provides an online shopping platform where customers can explore fashion products, browse different categories, manage their shopping carts, and place orders securely.

The platform includes a dedicated admin dashboard for managing products and customer orders, making the overall shopping and management process efficient and user-friendly.

## 🚀 Features

### Customer Features
- User registration and secure login authentication.
- Browse fashion products across Men, Women, and Kids categories.
- View product details and select available sizes.
- Add products to the shopping cart.
- Manage cart items and quantities.
- Apply discount coupons.
- Secure online payments using Razorpay.
- Place orders and view order history.
- Responsive design for desktop and mobile devices.

### Admin Features
- Admin authentication.
- Add and manage fashion products.
- Upload product images using Cloudinary.
- View and manage product listings.
- View customer orders.
- Update order statuses.
- Manage product inventory.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Database |
| JWT | Authentication |
| Bcrypt | Password hashing |
| Cloudinary | Image storage |
| Multer | Image upload handling |
| Razorpay | Payment integration |
| Nodemailer | Email notifications |
| CSS | Responsive user interface |

## 📁 Project Structure

```text
FashionMart/
│
├── frontend/       # Customer-facing React application
├── backend/        # Node.js and Express.js server
├── admin/          # Admin dashboard (React + Vite)
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/raghavendra-544/E_Commerce.git
cd E_Commerce
```

### 2. Backend Setup

```bash
cd backend
npm install
node index.js
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

### 4. Admin Panel Setup

```bash
cd admin
npm install
npm run dev
```

### 5. Environment Variables

Configure the required environment variables in your backend `.env` file:

- MongoDB connection string
- JWT secret
- Cloudinary credentials
- Razorpay API credentials
- Email service credentials
- Frontend and admin URLs

## 🌐 Live Deployment

| Component | URL |
|---|---|
| Customer Frontend | [FashionMart Website](https://e-commerce-frontend-syf0.onrender.com) |
| Backend API | [FashionMart Backend](https://e-commerce-backend-rp1b.onrender.com) |
| Admin Dashboard | [FashionMart Admin](https://e-commerce-admin-ifi3.onrender.com) |

## 🔮 Future Enhancements – AI Integration

1. **Hybrid Product Recommendation System** – Recommends relevant fashion products based on user preferences, browsing behaviour, and product similarities.

2. **AI-Powered Visual Search** – Allows customers to upload an image and discover visually similar fashion products.

3. **AR Virtual Try-On** – Enables customers to virtually visualize how selected fashion products may look on them before purchasing.

4. **AI Shopping Assistant** – An intelligent shopping assistant that helps customers discover products, answer shopping-related queries, and receive personalized suggestions.

## 👨‍💻 Developer

**Raghavendra K**

GitHub: [raghavendra-544](https://github.com/raghavendra-544)

---

*FashionMart aims to deliver a convenient, secure, and interactive online fashion shopping experience using modern full-stack web technologies, with AI-powered enhancements planned for future development.*

# FashionMart AI – AI-Powered Fashion E-Commerce Platform

FashionMart AI is an intelligent fashion e-commerce platform that combines modern online shopping functionalities with Artificial Intelligence (AI) and Machine Learning (ML) technologies to enhance product discovery, personalization, and virtual shopping experiences.

## 🌐 Live Project Demo

Explore the deployed FashionMart AI platform:

| Component | Live URL |
|---|---|
| **Customer Frontend** | [FashionMart Website](https://e-commerce-frontend-syf0.onrender.com) |
| **Admin Dashboard** | [Admin Panel](https://e-commerce-admin-ifi3.onrender.com) |
| **Backend API** | [Backend Server](https://e-commerce-backend-rp1b.onrender.com) |
| **AI Engine** | [AI Engine](https://fashionmart-ai-engine.onrender.com) |

The application is deployed using Render, with separate services for the customer frontend, administration dashboard, backend API, and AI engine.

## 🚀 Key Features

### 🛍️ E-Commerce Functionalities

- User registration and secure authentication.
- Product browsing and category-based filtering.
- Shopping cart and size selection.
- Online payment integration using Razorpay.
- Order placement and order history.
- Admin dashboard for product and order management.
- Cloudinary-based product image management.

### 🤖 AI-Powered Features

**1. Hybrid Product Recommendation System**

- Content-based product recommendations.
- Collaborative filtering.
- Personalized product discovery.
- Intelligent product ranking.

**2. AI Visual Search**

- Upload clothing images to search for visually similar products.
- Image preprocessing and visual feature extraction.
- Similarity-based product retrieval.

**3. Virtual Try-On**

- AI-based clothing segmentation using SegFormer.
- Human pose detection using MediaPipe.
- Garment positioning and alignment.
- Camera-based clothing overlay.

**4. AI Shopping Assistant**

- Gemini API integration.
- Natural-language shopping assistance.
- Product discovery and recommendations.
- Product suggestions with relevant images and prices.

## 🛠️ Technology Stack

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript

### Admin Dashboard
- React.js
- Vite
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

### AI Engine
- Python
- FastAPI
- Machine Learning and Computer Vision libraries
- SegFormer
- MediaPipe
- Gemini API

### Database and External Services
- MongoDB Atlas
- Cloudinary
- Razorpay

### Deployment
- Render

## 🏗️ System Architecture

```text
                    FASHIONMART AI
                          |
             +------------+------------+
             |                         |
       Customer Frontend          Admin Dashboard
          (React.js)               (React + Vite)
             |                         |
             +------------+------------+
                          |
                   Backend Server
                  (Node + Express)
                          |
             +------------+------------+
             |            |            |
          MongoDB     Cloudinary    Razorpay
             |
          AI Engine
       (Python + FastAPI)
             |
       +-----+------+-------+--------+
       |            |       |        |
     Hybrid      Visual   Virtual   AI Shopping
  Recommendation Search   Try-On    Assistant
```

## 📂 Project Structure

```text
FashionMart-AI/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── admin/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── index.js
│   └── package.json
│
├── ai-engine/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
│
└── README.md
```

*Note: The AI engine directory structure is illustrative. Adjust it to match the actual repository.*

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/raghavendra-544/E_Commerce.git

cd E_Commerce
```

### 2. Install and Run the Frontend

```bash
cd frontend
npm install
npm start
```

### 3. Install and Run the Backend

```bash
cd backend
npm install
node index.js
```

### 4. Install and Run the Admin Dashboard

```bash
cd admin
npm install
npm run dev
```

### 5. Install and Run the AI Engine

Navigate to the AI engine directory and install the Python dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI application using the configured entry point:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Make sure the required environment variables and service URLs are configured before starting the application.

## 🔐 Environment Variables

Create the required `.env` files for the respective services.

Example backend configuration:

```env
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

CLIENT_URL=your_frontend_url
ADMIN_URL=your_admin_url
```

Configure additional AI service credentials, including the Gemini API key, wherever required by the application.

**Security:** Never upload API keys, passwords, database credentials, or secret configuration files to GitHub.

## ☁️ Deployment

FashionMart AI uses Render for deploying its independent application services.

| Service | Technology | Hosting |
|---|---|---|
| Customer Frontend | React.js | Render |
| Admin Dashboard | React.js + Vite | Render |
| Backend API | Node.js + Express.js | Render |
| AI Engine | Python + FastAPI | Render |
| Database | MongoDB Atlas | MongoDB Atlas |
| Image Storage | Cloudinary | Cloudinary |

## 🎯 Project Objectives

- Enhance the online fashion shopping experience.
- Implement intelligent product recommendations.
- Enable image-based fashion product discovery.
- Provide AI-powered virtual clothing try-on.
- Build an intelligent shopping assistant.
- Explore 3D clothing visualization and reconstruction.

## 🔮 Future Enhancements

### 3D Clothing Reconstruction

FashionMart AI aims to explore an open-source 2D-to-3D clothing reconstruction system to advance its virtual shopping experience.

**Proposed features:**
- Convert 2D clothing product images into 3D garment models.
- Generate 3D garment geometry and textures.
- Export 3D models in GLB/GLTF format.
- Integrate interactive 3D clothing visualization.
- Enable garment fitting on 3D human avatars.
- Explore realistic cloth simulation and deformation.

**Proposed technology stack:**

| Technology | Purpose |
|---|---|
| Blender | 3D garment editing and model processing |
| PyTorch | Deep learning and AI inference |
| FastAPI | AI service integration |
| Three.js | Interactive 3D model visualization |
| MediaPipe | Human pose detection |
| GLB / GLTF | 3D model representation |

**Note:** Automatic AI-based 2D-to-3D reconstruction and full 3D garment fitting are planned enhancements, not currently completed features.

## 📌 Project Repository

**GitHub:** [FashionMart AI – Source Code](https://github.com/raghavendra-544/E_Commerce)

## 📜 License

Add an appropriate open-source license after verifying the licenses of the included dependencies, models, and assets.

# 🏠 RentEase – Furniture & Appliance Rental Platform

A full-stack web application that allows customers to rent furniture and home appliances online. RentEase provides a seamless rental experience with product browsing, rental bookings, inventory management, customer maintenance support, and dedicated vendor and admin dashboards.

---

## 📌 Project Overview

RentEase is designed to simplify renting furniture and household appliances without purchasing them.

Customers can explore available products, select rental durations, add products to their cart, book rentals, and track their rental history.

The platform also provides dedicated dashboards for vendors and administrators to manage products, rental orders, customers, and maintenance requests.

## 🎯 Project Objectives

- Develop a user-friendly online rental platform.
- Simplify furniture and appliance rental bookings.
- Provide secure authentication and role-based access.
- Automate product availability and inventory management.
- Enable vendors to manage products and rental orders.
- Allow administrators to monitor and manage the platform.

---

## ✨ Key Features

### 👤 Customer Module
- Customer registration and login.
- Browse furniture and appliances.
- View product details and rental prices.
- Select rental duration and quantity.
- Add products to shopping cart.
- Checkout and place rental bookings.
- Select delivery address and delivery date.
- View active and previous rentals.
- Cancel eligible pending bookings.
- Submit and track maintenance requests.

### 🏪 Vendor Module
- Dedicated vendor dashboard.
- View product and rental statistics.
- Add, edit and manage products.
- Manage product pricing and stock.
- View customer rental orders.
- Update rental order statuses.
- View and manage maintenance requests.
- Track maintenance request progress.

### 🛡️ Admin Module
- Dedicated admin dashboard.
- Monitor platform statistics.
- Manage registered users.
- View and monitor products.
- Monitor rental bookings.
- Manage maintenance requests.
- Search and filter records.
- Monitor customer, vendor and product information.

---

## 📸 Application Screenshots

### 🏠 Homepage

![RentEase Homepage](screenshots/homepage.png)

### 🔐 Login and Registration

![Login and Registration](screenshots/login-register.png)

### 👤 Customer Dashboard

![Customer Dashboard](screenshots/customer-dashboard.png)

### 🛍️ Product Listing

![Products](screenshots/products.png)

### 📦 Product Details

![Product Details](screenshots/product-details.png)

### 🛒 Shopping Cart

![Shopping Cart](screenshots/cart.png)

### 💳 Checkout

![Checkout](screenshots/checkout.png)

### 📋 Rental History

![Rental History](screenshots/rental-history.png)

### 🔧 Customer Maintenance Requests

![Maintenance Requests](screenshots/maintenance.png)

### 🏪 Vendor Dashboard

![Vendor Dashboard](screenshots/vendor-dashboard.png)

### 📦 Vendor Product Management

![Vendor Products](screenshots/vendor-products.png)

### 📋 Vendor Rental Orders

![Vendor Rental Orders](screenshots/vendor-orders.png)

### 🛡️ Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### 👥 Admin User Management

![Admin Users](screenshots/admin-users.png)

### 📦 Admin Product Management

![Admin Products](screenshots/admin-products.png)

### 📋 Admin Rental Management

![Admin Rentals](screenshots/admin-rentals.png)

### 🔧 Admin Maintenance Management

![Admin Maintenance](screenshots/admin-maintenance.png)

---

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB Atlas
- Mongoose

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs
- Role-based authorization

### Development Tools
- Visual Studio Code
- Postman
- Git
- GitHub
- Google Chrome

---

## 🏗️ Project Architecture

RentEase follows a full-stack client-server architecture.

```text
                 RentEase Platform
                        |
             -----------------------
             |                     |
          Frontend               Backend
             |                     |
       React + Vite            Node.js
             |                     |
        Tailwind CSS            Express.js
             |                     |
           Axios              REST APIs
             |                     |
             -----------------------
                        |
                  MongoDB Atlas
```

---

## 📂 Project Folder Structure

```text
RentEase/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── homepage.png
│   ├── customer-dashboard.png
│   ├── login-register.png
│   ├── products.png
│   ├── product-details.png
│   ├── cart.png
│   ├── checkout.png
│   ├── rental-history.png
│   ├── maintenance.png
│   ├── vendor-dashboard.png
│   ├── vendor-products.png
│   ├── vendor-orders.png
│   ├── admin-dashboard.png
│   ├── admin-users.png
│   ├── admin-products.png
│   ├── admin-rentals.png
│   └── admin-maintenance.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following software:

- Node.js
- npm
- MongoDB Atlas account
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/sakshi-mhatre04/RentEase.git
```

```bash
cd RentEase
```

### Step 2: Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder.

Add your environment configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Use the exact variable names expected by your backend configuration. Never upload your actual `.env` file or secrets to GitHub.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔗 Main API Modules

| Module | API Endpoint | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Registration and login |
| Products | `/api/products` | Product management |
| Cart | `/api/cart` | Shopping cart |
| Rentals | `/api/rentals` | Customer rental bookings |
| Rental Management | `/api/rental-management` | Vendor rental management |
| Maintenance | `/api/maintenance` | Customer maintenance requests |
| Vendor Maintenance | `/api/vendor/maintenance` | Vendor maintenance management |
| Admin | `/api/admin` | Administrative operations |

---

## 🗄️ Database Modules

The application uses MongoDB collections for managing:

- Users
- Products
- Rentals
- Carts
- Maintenance Requests

Mongoose schemas define the structure and relationships between application data.

---

## 🔐 Security Features

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Role-based access control.
- Vendor product ownership validation.
- Backend input validation.
- Controlled inventory updates.

---

## 🧪 Testing

The application has been tested using Postman and the browser.

Testing includes:

- Customer registration and login.
- Vendor and admin authentication.
- Product creation and management.
- Cart operations.
- Rental booking and cancellation.
- Inventory availability updates.
- Rental status management.
- Maintenance request management.
- Admin user and product management.
- Dashboard search and filtering.
- Mobile responsiveness.

---

## 📱 Responsive Design

RentEase includes responsive layouts designed to support desktop and mobile screen sizes.

---

## 🚀 Future Enhancements

- Online payment gateway integration using Razorpay.
- Product image upload using Cloudinary.
- Email and SMS notifications.
- Rental renewal and automatic reminders.
- Advanced analytics and reporting.
- Deployment on cloud platforms.
- Additional service areas and vendor expansion.

---

## 👩‍💻 Developer

**Sakshi Mhatre**

Master of Computer Applications (MCA)

Full-Stack Development | React.js | Node.js | Express.js | MongoDB

GitHub: [sakshi-mhatre04](https://github.com/sakshi-mhatre04)

Project Repository: [RentEase](https://github.com/sakshi-mhatre04/RentEase)

---

## 📄 License

This project is developed for educational, internship and portfolio purposes.

---

⭐ If you find this project interesting, feel free to explore the repository!
# RentEase – Furniture & Appliance Rental Platform

A full-stack web application that allows customers to rent furniture and home appliances online. RentEase provides dedicated dashboards for customers, vendors, and administrators to manage products, rentals, inventory, and maintenance requests.

## About the Project

RentEase is designed to simplify the furniture and appliance rental process through a user-friendly online platform.

Customers can explore available products, add items to their cart, book rentals, and track their rental history. Vendors can manage their products and rental orders, while administrators can oversee users, products, rentals, and maintenance activities.

## Key Features

### Customer
- User registration and secure login.
- Browse furniture and appliance products.
- View product details, rental prices, and security deposits.
- Add products to cart.
- Book rental products.
- Select delivery details and rental duration.
- View rental history and rental status.
- Submit and track maintenance requests.

### Vendor
- Dedicated vendor dashboard.
- Add, edit, and manage rental products.
- Manage product inventory and availability.
- View customer rental orders.
- Update rental order statuses.
- View and manage maintenance requests.

### Administrator
- Dedicated admin dashboard.
- Manage customer and vendor accounts.
- Activate and deactivate user accounts.
- View and manage products.
- Monitor rental orders.
- View and manage maintenance requests.
- Search and filter dashboard records.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Vite
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs
- Role-based access control
- Protected API routes

### Development Tools
- Visual Studio Code
- Postman
- Git
- GitHub
- MongoDB Atlas

## Project Structure

```text
RentEase/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── AdminDashboard.jsx
│       │   ├── AuthModal.jsx
│       │   ├── Cart.jsx
│       │   ├── Checkout.jsx
│       │   ├── CustomerDashboard.jsx
│       │   ├── ProductDetails.jsx
│       │   └── VendorDashboard.jsx
│       │
│       ├── context/
│       │   └── AuthContext.jsx
│       │
│       ├── services/
│       │   ├── api.js
│       │   └── testAPI.js
│       │
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── createAdmin.js
│   ├── createVendor.js
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/sakshi-mhatre04/RentEase.git
```

Navigate to the project directory:

```bash
cd RentEase
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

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

## API Modules

The backend provides REST API modules for:

- Authentication and user profiles.
- Product management.
- Shopping cart operations.
- Rental booking and cancellation.
- Vendor rental management.
- Maintenance requests.
- Administrative operations.

## Security

- Passwords are hashed using bcryptjs.
- JWT-based authentication.
- Protected routes for authenticated users.
- Role-based authorization for customers, vendors, and administrators.
- Environment variables used for sensitive configuration.
- Environment files excluded from Git tracking.

## Future Enhancements

- Online payment integration.
- Product image upload and management.
- Rental renewal and automatic reminders.
- Advanced analytics and reporting.
- Improved product recommendations.
- Deployment to cloud platforms.
- Additional service areas and locations.

## Developer

**Sakshi Mhatre**

MCA Student | Full-Stack Development Enthusiast

GitHub: [sakshi-mhatre04](https://github.com/sakshi-mhatre04)

Project Repository: [RentEase](https://github.com/sakshi-mhatre04/RentEase)

---

If you find this project interesting, feel free to explore the repository.

**RentEase – Making Furniture & Appliance Rentals Simple!**
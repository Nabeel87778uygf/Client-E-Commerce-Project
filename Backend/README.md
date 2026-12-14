# 🛒 VARYA E-Commerce Backend (Node.js + Express + MySQL)

Yeh mukammal aur proper backend hai jo **Node.js, Express.js aur MySQL** par tayyar kiya gaya hai.

---

## 📁 Folder Structure

```
Backend/
├── package.json               # Backend dependencies & scripts
├── .env                       # Environment configuration (MySQL credentials)
├── .env.example               # Example config
├── schema.sql                 # MySQL Database creation script
└── src/
    ├── config/
    │   └── db.js              # MySQL connection pool & automatic table initialization
    ├── controllers/
    │   ├── authController.js  # Admin login & password change
    │   ├── orderController.js # Checkout, tracking, and order management
    │   ├── productController.js # Product catalog & inventory stock
    │   └── messageController.js # Contact form inquiries
    ├── routes/
    │   ├── authRoutes.js      # /api/auth
    │   ├── orderRoutes.js     # /api/orders
    │   ├── productRoutes.js   # /api/products
    │   └── messageRoutes.js   # /api/messages
    └── server.js              # Main Express Server
```

---

## ⚡ Quick Setup Instructions

### 1. Requirements
* **Node.js** (v18 ya higher)
* **MySQL Server** (XAMPP / WampServer / MySQL Workbench / Laragon)

### 2. Dependencies Install Karein
Terminal ya Command Prompt open karein aur `Backend` folder mein jayein:
```bash
cd Backend
npm install
```

### 3. MySQL Database Setup
Apna XAMPP / MySQL start karein.
`.env` file mein apni MySQL details check karein:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=varya_ecommerce
DB_PORT=3306
```
*(Server start hote hi `varya_ecommerce` database aur tamam tables automatically create ho jayenge!)*

Agar aap manually tables create karna chahein, to phpMyAdmin ya MySQL Workbench mein `schema.sql` file ko run kar sakte hain.

### 4. Backend Server Run Karein
```bash
npm run dev
```
Ya:
```bash
npm start
```
Server chalne par message aayega:
`🚀 VARYA Backend Server running on: http://localhost:5000`
`✅ MySQL Connected successfully to database: "varya_ecommerce"`

---

## 📡 API Endpoints Documentation

### 📦 Orders
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Naya order place karein (Checkout) |
| `GET` | `/api/orders` | Tamam orders get karein (Admin) |
| `GET` | `/api/orders/track/:query` | Order track karein by ID ya Phone |
| `PATCH`| `/api/orders/:id/status` | Order status tabdeel karein (Pending, Confirmed, Shipped, Delivered) |
| `DELETE`| `/api/orders/:id` | Order delete karein |

### 🏷️ Products & Inventory
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | Tamam products aur live stock hasil karein |
| `POST` | `/api/products` | Naya product add karein (Admin) |
| `PATCH`| `/api/products/:id/stock` | Product stock update karein |
| `DELETE`| `/api/products/:id` | Product delete karein |

### ✉️ Contact Messages
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/messages` | Contact form message bhejein |
| `GET` | `/api/messages` | Tamam customer messages dekhein (Admin) |
| `PATCH`| `/api/messages/:id/read` | Message ko mark as read karein |
| `DELETE`| `/api/messages/:id` | Message delete karein |

### 🔐 Admin Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Admin secret login |
| `POST` | `/api/auth/change-password` | Admin password update |

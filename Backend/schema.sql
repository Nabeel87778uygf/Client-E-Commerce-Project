-- ─────────────────────────────────────────────────────────────
-- VARYA E-COMMERCE DATABASE SCHEMA (MySQL)
-- ─────────────────────────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS varya_ecommerce
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE varya_ecommerce;

-- 1. Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  old_price DECIMAL(10, 2) DEFAULT NULL,
  image VARCHAR(500) NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 5.0,
  badge VARCHAR(50) DEFAULT NULL,
  stock INT DEFAULT 15,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(50) PRIMARY KEY,
  customer_name VARCHAR(191) NOT NULL,
  customer_phone VARCHAR(50) NOT NULL,
  email VARCHAR(191) DEFAULT NULL,
  province VARCHAR(100) DEFAULT 'Punjab',
  city VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  notes TEXT DEFAULT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  delivery_charge DECIMAL(10, 2) DEFAULT 250.00,
  total DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50) DEFAULT 'Cash on Delivery',
  status ENUM(
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ) DEFAULT 'Pending',
  courier_name VARCHAR(100) DEFAULT NULL,
  tracking_number VARCHAR(100) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customer_phone (customer_phone),
  INDEX idx_status (status)
);

-- 4. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  size VARCHAR(50) DEFAULT NULL,
  image VARCHAR(500) DEFAULT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 5. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  mobile VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Initial Seed Data ───

-- 1. Initial Admin User (Email: nabeelahmad.orkz@gmail.com | Password: admin123)
-- Password hash generated using bcrypt (10 rounds):
INSERT INTO admin_users (email, password_hash, role)
SELECT 'nabeelahmad.orkz@gmail.com', '$2a$10$qChK/RSMIb2Ky/RmWSzypONH7tCiRcGQS4o2/oobYs6IBDq9bkz4O', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM admin_users WHERE email = 'nabeelahmad.orkz@gmail.com');

-- 2. Initial Products
INSERT INTO products (name, category, price, old_price, image, rating, badge, stock)
SELECT 'Obsidian Classic Watch', 'Watches', 2499.00, 3299.00, 'https://images.unsplash.com/photo-1621341103818-01dada8c6ef8?auto=format&fit=crop&w=1200&q=85', 4.9, '24% OFF', 24
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Obsidian Classic Watch');

INSERT INTO products (name, category, price, old_price, image, rating, badge, stock)
SELECT 'Heritage Leather Slippers', 'Slippers', 1799.00, 2199.00, 'https://images.unsplash.com/photo-1585120824848-8a5cd41493d2?auto=format&fit=crop&w=1200&q=85', 4.8, '18% OFF', 18
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Heritage Leather Slippers');

INSERT INTO products (name, category, price, old_price, image, rating, badge, stock)
SELECT 'Cloud Runner Sneakers', 'Thrift Shoes', 3499.00, 4499.00, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1200&q=85', 4.7, '22% OFF', 8
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Cloud Runner Sneakers');

INSERT INTO products (name, category, price, old_price, image, rating, badge, stock)
SELECT 'Velvet Matte Lip Color', 'Makeup', 899.00, 1199.00, 'https://images.unsplash.com/photo-1780382131490-3f23619ef845?auto=format&fit=crop&w=1200&q=85', 4.9, '25% OFF', 45
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Velvet Matte Lip Color');

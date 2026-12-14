import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "varya_ecommerce",
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Initialize MySQL Database & Tables automatically on server startup.
 */
export async function initDB() {
  try {
    // 1. Check server connection (without database first)
    const tempConnection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      port: Number(process.env.DB_PORT) || 3306,
    });

    const dbName = process.env.DB_NAME || "varya_ecommerce";
    await tempConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await tempConnection.end();

    // 2. Connect to the database pool
    const connection = await pool.getConnection();
    console.log(`✅ MySQL Connected successfully to database: "${dbName}"`);

    // 3. Create Tables if they don't exist
    await connection.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(191) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await connection.query(`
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
      ) ENGINE=InnoDB;
    `);

    await connection.query(`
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
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        size VARCHAR(50) DEFAULT NULL,
        image VARCHAR(500) DEFAULT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(191) NOT NULL,
        mobile VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // 4. Seed Admin User directly into admin_users table
    const adminEmail = process.env.ADMIN_EMAIL || "nabeelahmad.orkz@gmail.com";
    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "admin123";

    const [existingAdmins] = await connection.query(
      "SELECT id FROM admin_users WHERE email = ? LIMIT 1",
      [adminEmail]
    );

    if (existingAdmins.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await connection.query(
        "INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')",
        [adminEmail, passwordHash]
      );
      console.log(`🔐 Admin user pre-stored in database:`);
      console.log(`   - Email: ${adminEmail}`);
      console.log(`   - Password: ${adminPassword}`);
    }

    // 5. Seed sample products if table is empty
    const [existingProducts] = await connection.query("SELECT COUNT(*) as count FROM products");
    if (existingProducts[0].count === 0) {
      await connection.query(`
        INSERT INTO products (name, category, price, old_price, image, rating, badge, stock) VALUES
        ('Obsidian Classic Watch', 'Watches', 2499.00, 3299.00, 'https://images.unsplash.com/photo-1621341103818-01dada8c6ef8?auto=format&fit=crop&w=1200&q=85', 4.9, '24% OFF', 24),
        ('Heritage Leather Slippers', 'Slippers', 1799.00, 2199.00, 'https://images.unsplash.com/photo-1585120824848-8a5cd41493d2?auto=format&fit=crop&w=1200&q=85', 4.8, '18% OFF', 18),
        ('Cloud Runner Sneakers', 'Thrift Shoes', 3499.00, 4499.00, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1200&q=85', 4.7, '22% OFF', 8),
        ('Velvet Matte Lip Color', 'Makeup', 899.00, 1199.00, 'https://images.unsplash.com/photo-1780382131490-3f23619ef845?auto=format&fit=crop&w=1200&q=85', 4.9, '25% OFF', 45)
      `);
      console.log("📦 Default products seeded into MySQL.");
    }

    connection.release();
  } catch (error) {
    console.error("❌ MySQL Connection/Init Error:", error.message);
    console.log("👉 Tip: Make sure your MySQL server (e.g. XAMPP, WAMP, or MySQL service) is running.");
  }
}

export default pool;

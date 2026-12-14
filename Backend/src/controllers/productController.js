import pool from "../config/db.js";

/**
 * Get all products
 */
export async function getAllProducts(req, res) {
  try {
    const [rows] = await pool.query(`SELECT * FROM products ORDER BY id DESC`);
    const products = rows.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      price: Number(p.price),
      old: p.old_price ? Number(p.old_price) : undefined,
      image: p.image,
      rating: Number(p.rating),
      badge: p.badge || undefined,
      stock: p.stock !== null ? Number(p.stock) : 15,
    }));
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products." });
  }
}

/**
 * Add a new product (Admin)
 */
export async function addProduct(req, res) {
  try {
    const { name, category, price, old, image, stock } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: "Name and Price are required." });
    }

    const defaultImg =
      image ||
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

    const [result] = await pool.query(
      `INSERT INTO products (name, category, price, old_price, image, stock, rating, badge)
       VALUES (?, ?, ?, ?, ?, ?, 5.0, 'NEW')`,
      [
        name,
        category || "Watches",
        price,
        old || Math.round(Number(price) * 1.25),
        defaultImg,
        stock !== undefined ? Number(stock) : 15,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product added successfully!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ error: "Failed to add product." });
  }
}

/**
 * Update product stock level (Admin)
 */
export async function updateStock(req, res) {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    await pool.query(`UPDATE products SET stock = ? WHERE id = ?`, [
      Math.max(0, Number(stock)),
      id,
    ]);

    res.json({ success: true, message: "Stock updated successfully!" });
  } catch (error) {
    console.error("Error updating stock:", error);
    res.status(500).json({ error: "Failed to update stock." });
  }
}

/**
 * Delete product (Admin)
 */
export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM products WHERE id = ?`, [id]);
    res.json({ success: true, message: "Product deleted successfully!" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "Failed to delete product." });
  }
}

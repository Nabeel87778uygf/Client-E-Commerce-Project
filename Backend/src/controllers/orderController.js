import pool from "../config/db.js";

/**
 * Create a new Order (Checkout)
 */
export async function createOrder(req, res) {
  try {
    const {
      customerName,
      customerPhone,
      email,
      province,
      city,
      address,
      notes,
      items,
      subtotal,
      deliveryCharge,
      total,
      paymentMethod,
    } = req.body;

    if (!customerName || !customerPhone || !city || !address) {
      return res.status(400).json({ error: "Required fields are missing." });
    }

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderId = `ORD-${randomSuffix}`;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Insert into orders table
      await connection.query(
        `INSERT INTO orders 
          (id, customer_name, customer_phone, email, province, city, address, notes, subtotal, delivery_charge, total, payment_method, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          customerName,
          customerPhone,
          email || null,
          province || "Punjab",
          city,
          address,
          notes || null,
          subtotal || 0,
          deliveryCharge || 250,
          total || 0,
          paymentMethod || "Cash on Delivery",
          "Pending",
        ]
      );

      // 2. Insert items
      if (items && Array.isArray(items)) {
        for (const it of items) {
          await connection.query(
            `INSERT INTO order_items (order_id, product_name, price, quantity, size, image)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              orderId,
              it.name || it.productName,
              it.price || 0,
              it.quantity || 1,
              it.size || null,
              it.image || null,
            ]
          );
        }
      }

      await connection.commit();
      connection.release();

      res.status(201).json({
        success: true,
        message: "Order placed successfully!",
        orderId,
      });
    } catch (err) {
      await connection.rollback();
      connection.release();
      throw err;
    }
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ error: "Failed to create order." });
  }
}

/**
 * Get all Orders (for Admin Dashboard)
 */
export async function getAllOrders(req, res) {
  try {
    const [orders] = await pool.query(
      `SELECT * FROM orders ORDER BY created_at DESC`
    );

    // Attach items to each order
    const [items] = await pool.query(`SELECT * FROM order_items`);

    const ordersWithItems = orders.map((o) => {
      const orderItems = items
        .filter((it) => it.order_id === o.id)
        .map((it) => ({
          name: it.product_name,
          price: Number(it.price),
          quantity: it.quantity,
          size: it.size,
          image: it.image,
        }));

      return {
        id: o.id,
        customerName: o.customer_name,
        customerPhone: o.customer_phone,
        email: o.email,
        province: o.province,
        city: o.city,
        address: o.address,
        notes: o.notes,
        subtotal: Number(o.subtotal),
        deliveryCharge: Number(o.delivery_charge),
        total: Number(o.total),
        paymentMethod: o.payment_method,
        status: o.status,
        courierName: o.courier_name,
        trackingNumber: o.tracking_number,
        createdAt: o.created_at,
        items: orderItems,
      };
    });

    res.json(ordersWithItems);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ error: "Failed to fetch orders." });
  }
}

/**
 * Track an Order by ID or Phone (for Customer Track Order Page)
 */
export async function trackOrder(req, res) {
  try {
    const { query } = req.params;
    const clean = query.trim().toUpperCase().replace("#", "");

    const [rows] = await pool.query(
      `SELECT * FROM orders 
       WHERE UPPER(id) = ? 
          OR customer_phone LIKE ? 
       ORDER BY created_at DESC LIMIT 1`,
      [clean, `%${clean.replace(/\D/g, "")}%`]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order = rows[0];
    const [items] = await pool.query(
      `SELECT * FROM order_items WHERE order_id = ?`,
      [order.id]
    );

    res.json({
      id: order.id,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      email: order.email,
      province: order.province,
      city: order.city,
      address: order.address,
      notes: order.notes,
      subtotal: Number(order.subtotal),
      deliveryCharge: Number(order.delivery_charge),
      total: Number(order.total),
      paymentMethod: order.payment_method,
      status: order.status,
      courierName: order.courier_name,
      trackingNumber: order.tracking_number,
      createdAt: order.created_at,
      items: items.map((it) => ({
        name: it.product_name,
        price: Number(it.price),
        quantity: it.quantity,
        size: it.size,
        image: it.image,
      })),
    });
  } catch (error) {
    console.error("Error tracking order:", error);
    res.status(500).json({ error: "Failed to track order." });
  }
}

/**
 * Update Order Status (Admin)
 */
export async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, courierName, trackingNumber } = req.body;

    const [result] = await pool.query(
      `UPDATE orders 
       SET status = ?,
           courier_name = COALESCE(?, courier_name),
           tracking_number = COALESCE(?, tracking_number)
       WHERE id = ?`,
      [status, courierName || null, trackingNumber || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    res.json({ success: true, message: "Order status updated successfully!" });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ error: "Failed to update order status." });
  }
}

/**
 * Delete Order (Admin)
 */
export async function deleteOrder(req, res) {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM orders WHERE id = ?`, [id]);
    res.json({ success: true, message: "Order deleted successfully!" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ error: "Failed to delete order." });
  }
}

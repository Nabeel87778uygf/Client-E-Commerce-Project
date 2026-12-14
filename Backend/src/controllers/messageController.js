import pool from "../config/db.js";

/**
 * Submit contact form message
 */
export async function createMessage(req, res) {
  try {
    const { name, mobile, message } = req.body;

    if (!name || !mobile || !message) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const id = `MSG-${Date.now()}`;

    await pool.query(
      `INSERT INTO contact_messages (id, name, mobile, message, is_read)
       VALUES (?, ?, ?, ?, FALSE)`,
      [id, name.trim(), mobile.trim(), message.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Message received successfully!",
      id,
    });
  } catch (error) {
    console.error("Error creating message:", error);
    res.status(500).json({ error: "Failed to send message." });
  }
}

/**
 * Get all contact messages (Admin)
 */
export async function getAllMessages(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM contact_messages ORDER BY created_at DESC`
    );

    const messages = rows.map((m) => ({
      id: m.id,
      name: m.name,
      mobile: m.mobile,
      message: m.message,
      read: Boolean(m.is_read),
      timestamp: m.created_at,
    }));

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages." });
  }
}

/**
 * Mark message as read
 */
export async function markRead(req, res) {
  try {
    const { id } = req.params;
    await pool.query(
      `UPDATE contact_messages SET is_read = TRUE WHERE id = ?`,
      [id]
    );
    res.json({ success: true, message: "Marked as read." });
  } catch (error) {
    console.error("Error marking message read:", error);
    res.status(500).json({ error: "Failed to mark message as read." });
  }
}

/**
 * Delete message
 */
export async function deleteMessage(req, res) {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM contact_messages WHERE id = ?`, [id]);
    res.json({ success: true, message: "Message deleted successfully." });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ error: "Failed to delete message." });
  }
}

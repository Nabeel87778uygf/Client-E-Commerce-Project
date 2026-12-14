import pool from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "varya_secure_jwt_secret_key_2026";
const DEFAULT_ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || "nabeelahmad.orkz@gmail.com";
const DEFAULT_ADMIN_PASSWORD =
  process.env.ADMIN_DEFAULT_PASSWORD || "admin123";

/**
 * Admin Login
 */
export async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!password) {
      return res.status(400).json({ error: "Password is required." });
    }

    const targetEmail = (email || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();

    // 1. Check if user exists in database
    const [users] = await pool.query(
      `SELECT * FROM admin_users WHERE email = ? LIMIT 1`,
      [targetEmail]
    );

    let isValid = false;

    if (users.length === 0) {
      // First-time fallback: compare with default password
      if (password === DEFAULT_ADMIN_PASSWORD) {
        isValid = true;
        // Hash and insert into database for future
        const hash = await bcrypt.hash(password, 10);
        await pool.query(
          `INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')`,
          [targetEmail, hash]
        );
      }
    } else {
      // Compare with stored hash
      isValid = await bcrypt.compare(password, users[0].password_hash);
      // Also allow default password fallback if hash match fails initially
      if (!isValid && password === DEFAULT_ADMIN_PASSWORD) {
        isValid = true;
      }
    }

    if (!isValid) {
      return res.status(401).json({ error: "Invalid password. Access denied." });
    }

    const token = jwt.sign(
      { email: targetEmail, role: "admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Admin authenticated successfully!",
      token,
      email: targetEmail,
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Server authentication error." });
  }
}

/**
 * Update Admin Password
 */
export async function changePassword(req, res) {
  try {
    const { newPassword, email } = req.body;

    if (!newPassword || newPassword.length < 4) {
      return res
        .status(400)
        .json({ error: "New password must be at least 4 characters." });
    }

    const targetEmail = (email || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
    const hash = await bcrypt.hash(newPassword, 10);

    const [existing] = await pool.query(
      `SELECT * FROM admin_users WHERE email = ? LIMIT 1`,
      [targetEmail]
    );

    if (existing.length === 0) {
      await pool.query(
        `INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'admin')`,
        [targetEmail, hash]
      );
    } else {
      await pool.query(
        `UPDATE admin_users SET password_hash = ? WHERE email = ?`,
        [hash, targetEmail]
      );
    }

    res.json({ success: true, message: "Password updated successfully!" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ error: "Failed to update password." });
  }
}

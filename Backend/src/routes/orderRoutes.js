import express from "express";
import {
  createOrder,
  getAllOrders,
  trackOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";

const router = express.Router();

// Customer Endpoints
router.post("/", createOrder);
router.get("/track/:query", trackOrder);

// Admin Endpoints
router.get("/", getAllOrders);
router.patch("/:id/status", updateOrderStatus);
router.delete("/:id", deleteOrder);

export default router;

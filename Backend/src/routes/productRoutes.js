import express from "express";
import {
  getAllProducts,
  addProduct,
  updateStock,
  deleteProduct,
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", getAllProducts);
router.post("/", addProduct);
router.patch("/:id/stock", updateStock);
router.delete("/:id", deleteProduct);

export default router;

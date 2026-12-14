import express from "express";
import {
  adminLogin,
  changePassword,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/login", adminLogin);
router.post("/change-password", changePassword);

export default router;

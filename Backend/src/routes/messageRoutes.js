import express from "express";
import {
  createMessage,
  getAllMessages,
  markRead,
  deleteMessage,
} from "../controllers/messageController.js";

const router = express.Router();

router.post("/", createMessage);
router.get("/", getAllMessages);
router.patch("/:id/read", markRead);
router.delete("/:id", deleteMessage);

export default router;

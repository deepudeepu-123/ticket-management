import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { addComment, getTicketComments } from "../controllers/commentController.js";

const router = express.Router();

router.post(
  "/:ticketId",
  protect,
  addComment
);

router.get("/:ticketId", protect, getTicketComments);

export default router;
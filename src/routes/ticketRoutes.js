import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

import {
  getAllTickets,
  createTicket,
  updateTicketStatus,
  getTicketById
} from "../controllers/ticketController.js";

const router = express.Router();

router.get("/", protect, getAllTickets);

router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createTicket
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "agent"),
  updateTicketStatus
);

router.get("/:id", protect, getTicketById);

export default router;
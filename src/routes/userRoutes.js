import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { getAllAgents } from "../controllers/userController.js";

const router = express.Router();

router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Admin"
    });
  }
);

router.get(
  "/agent",
  protect,
  authorizeRoles("admin", "agent"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Agent"
    });
  }
);

router.get("/profile", protect, (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

// Get all agents - Admin only
router.get(
  "/agents",
  protect,
  authorizeRoles("admin"),
  getAllAgents
);

export default router;
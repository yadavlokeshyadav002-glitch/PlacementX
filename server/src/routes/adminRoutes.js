import express from "express";
import {
  blacklistUser,
  getAdminDashboard,
  listAllUsers,
  removeBlacklist,
  setJobStatus
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("admin"), getAdminDashboard);
router.get("/users", protect, authorize("admin"), listAllUsers);
router.patch("/jobs/:jobId/status", protect, authorize("admin"), setJobStatus);
router.patch("/users/:userId/blacklist", protect, authorize("admin"), blacklistUser);
router.patch("/users/:userId/unblacklist", protect, authorize("admin"), removeBlacklist);

export default router;

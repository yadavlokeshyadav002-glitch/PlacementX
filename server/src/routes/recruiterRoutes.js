import express from "express";
import {
  getRecruiterDashboard,
  updateApplicationStatus,
  updateRecruiterProfile
} from "../controllers/recruiterController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("recruiter"), getRecruiterDashboard);
router.put("/profile", protect, authorize("recruiter"), updateRecruiterProfile);
router.patch(
  "/applications/:applicationId/status",
  protect,
  authorize("recruiter"),
  updateApplicationStatus
);

export default router;

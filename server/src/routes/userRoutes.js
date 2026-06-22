import express from "express";
import { getUserDashboard, updateStudentProfile } from "../controllers/userController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { resumeUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("user"), getUserDashboard);
router.put(
  "/profile",
  protect,
  authorize("user"),
  resumeUpload.single("resume"),
  updateStudentProfile
);

export default router;

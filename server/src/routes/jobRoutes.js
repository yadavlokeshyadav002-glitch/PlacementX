import express from "express";
import {
  applyForJob,
  createJob,
  listJobs,
  updateJob,
  updateRecruiterJobStatus
} from "../controllers/jobController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, listJobs);
router.post("/", protect, authorize("recruiter"), createJob);
router.put("/:jobId", protect, authorize("recruiter"), updateJob);
router.patch("/:jobId/status", protect, authorize("recruiter"), updateRecruiterJobStatus);
router.post("/:jobId/apply", protect, authorize("user"), applyForJob);

export default router;

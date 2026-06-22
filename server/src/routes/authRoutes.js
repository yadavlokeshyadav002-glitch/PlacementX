import express from "express";
import { login, me, register, requestOtp, socialLogin, verifyOtp } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/otp/request", requestOtp);
router.post("/otp/verify", verifyOtp);
router.post("/social", socialLogin);
router.get("/me", protect, me);

export default router;

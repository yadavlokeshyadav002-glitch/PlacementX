import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import {
  requireSmtpConfig,
  sendAccountCreatedEmail,
  sendOtpEmail
} from "../utils/email.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    authProvider: user.authProvider,
    emailVerified: user.emailVerified,
    profileCompleted: user.profileCompleted,
    studentProfile: user.studentProfile,
    recruiterProfile: user.recruiterProfile
  };
}

function createOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createProviderPassword(provider, email) {
  return `${provider}-${email}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    if (role === "admin") {
      res.status(400);
      throw new Error("Admin signup is disabled");
    }

    if (!["user", "recruiter"].includes(role)) {
      res.status(400);
      throw new Error("Role must be user or recruiter");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409);
      throw new Error("Email already exists");
    }

    requireSmtpConfig();

    const otp = createOtp();
    const user = await User.create({
      name,
      email,
      password,
      role,
      authProvider: "local",
      emailVerified: false,
      loginOtp: {
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    });
    await sendOtpEmail({ to: user.email, name: user.name, otp });

    res.status(201).json({
      requiresOtp: true,
      email: user.email,
      message: "OTP sent to email"
    });
  } catch (error) {
    next(error);
  }
}

export async function requestOtp(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404);
      throw new Error("No account found for this email");
    }

    if (user.emailVerified) {
      res.status(400);
      throw new Error("This email is already verified. Please login.");
    }

    const otp = createOtp();
    user.loginOtp = {
      code: otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    };
    await user.save();
    await sendOtpEmail({ to: user.email, name: user.name, otp });

    res.json({ message: "OTP sent to email" });
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user || !user.loginOtp?.code || user.loginOtp.code !== otp) {
      res.status(401);
      throw new Error("Invalid OTP");
    }

    if (new Date(user.loginOtp.expiresAt) < new Date()) {
      res.status(401);
      throw new Error("OTP expired. Request a new code.");
    }

    user.emailVerified = true;
    user.loginOtp = undefined;
    await user.save();
    await sendAccountCreatedEmail({ to: user.email, name: user.name, role: user.role });

    res.json({
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function socialLogin(req, res, next) {
  try {
    const { email, name, provider, role = "user" } = req.body;

    if (!["google", "facebook"].includes(provider)) {
      res.status(400);
      throw new Error("Provider must be google or facebook");
    }

    if (!["user", "recruiter"].includes(role)) {
      res.status(400);
      throw new Error("Role must be user or recruiter");
    }

    let user = await User.findOne({ email });
    let isNew = false;

    if (!user) {
      user = await User.create({
        name,
        email,
        role,
        password: createProviderPassword(provider, email),
        authProvider: provider,
        emailVerified: true
      });
      isNew = true;
    } else if (user.blacklist?.isBlacklisted && (user.blacklist.type === "permanent" || new Date(user.blacklist.until) > new Date())) {
      res.status(403);
      throw new Error("This account is blacklisted. Contact admin for access.");
    } else {
      user.authProvider = user.authProvider === "local" ? provider : user.authProvider;
      user.emailVerified = true;
      await user.save();
    }

    if (isNew) {
      await sendAccountCreatedEmail({ to: user.email, name: user.name, role: user.role });
    }

    res.status(isNew ? 201 : 200).json({
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    if (
      user.blacklist?.isBlacklisted &&
      (user.blacklist.type === "permanent" || new Date(user.blacklist.until) > new Date())
    ) {
      res.status(403);
      throw new Error("This account is blacklisted. Contact admin for access.");
    }

    if (!user.emailVerified && user.role !== "admin") {
      res.status(403);
      throw new Error("Verify your email OTP before logging in.");
    }

    res.json({
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

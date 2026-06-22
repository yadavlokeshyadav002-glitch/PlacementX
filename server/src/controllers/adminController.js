import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendAccountAccessEmail } from "../utils/email.js";

export async function getAdminDashboard(_req, res, next) {
  try {
    const [users, recruiters, jobs, applications] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(),
      Application.countDocuments()
    ]);

    const latestUsers = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(10);
    const studentsList = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });
    const recruitersList = await User.find({ role: "recruiter" })
      .select("-password")
      .sort({ createdAt: -1 });
    const latestJobs = await Job.find()
      .populate("recruiter", "name email recruiterProfile")
      .sort({ createdAt: -1 })
      .limit(10);
    const allJobs = await Job.find()
      .populate("recruiter", "name email recruiterProfile blacklist")
      .sort({ createdAt: -1 });
    const allApplications = await Application.find()
      .populate("user", "name email studentProfile blacklist")
      .populate("recruiter", "name email recruiterProfile blacklist")
      .populate("job")
      .sort({ createdAt: -1 });

    res.json({
      stats: { users, recruiters, jobs, applications },
      latestUsers,
      studentsList,
      recruitersList,
      latestJobs,
      allJobs,
      allApplications
    });
  } catch (error) {
    next(error);
  }
}

export async function listAllUsers(_req, res, next) {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
}

export async function setJobStatus(req, res, next) {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.jobId,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    res.json({ job });
  } catch (error) {
    next(error);
  }
}

export async function blacklistUser(req, res, next) {
  try {
    const { type, days, reason } = req.body;

    if (!["temporary", "permanent"].includes(type)) {
      res.status(400);
      throw new Error("Blacklist type must be temporary or permanent");
    }

    const until =
      type === "temporary"
        ? new Date(Date.now() + Number(days || 7) * 24 * 60 * 60 * 1000)
        : null;

    const targetUser = await User.findById(req.params.userId);

    if (!targetUser) {
      res.status(404);
      throw new Error("User not found");
    }

    if (targetUser.role === "admin") {
      res.status(400);
      throw new Error("Admin account cannot be blacklisted");
    }

    targetUser.blacklist = {
      isBlacklisted: true,
      type,
      until,
      reason: reason || "Blacklisted by admin",
      blacklistedBy: req.user._id,
      blacklistedAt: new Date()
    };
    await targetUser.save();
    await Notification.create({
      recipient: targetUser._id,
      type: "blacklist",
      title: type === "permanent" ? "Account permanently blacklisted" : "Account temporarily blacklisted",
      message:
        type === "permanent"
          ? `Your PlacementX account has been permanently blacklisted. Reason: ${reason || "Blacklisted by admin"}`
          : `Your PlacementX account has been blacklisted until ${until.toDateString()}. Reason: ${reason || "Blacklisted by admin"}`
    });
    await sendAccountAccessEmail({
      to: targetUser.email,
      name: targetUser.name,
      title: type === "permanent" ? "PlacementX account permanently blocked" : "PlacementX account temporarily blocked",
      message:
        type === "permanent"
          ? `Your account has been permanently blocked. Reason: ${reason || "Blacklisted by admin"}`
          : `Your account has been blocked until ${until.toDateString()}. Reason: ${reason || "Blacklisted by admin"}`
    });

    const user = await User.findById(targetUser._id).select("-password");

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function removeBlacklist(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        blacklist: {
          isBlacklisted: false,
          type: null,
          until: null,
          reason: "",
          blacklistedBy: null,
          blacklistedAt: null
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    await Notification.create({
      recipient: user._id,
      type: "unblacklist",
      title: "Account access restored",
      message: "Your PlacementX account blacklist has been removed by admin."
    });
    await sendAccountAccessEmail({
      to: user.email,
      name: user.name,
      title: "PlacementX account access restored",
      message: "Your account access has been restored by the admin."
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

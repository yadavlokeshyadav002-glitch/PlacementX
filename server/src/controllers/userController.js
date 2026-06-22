import fs from "fs/promises";
import pdf from "pdf-parse";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { calculateJobMatch, normalizeTerms } from "../utils/match.js";

async function parseResume(file) {
  if (!file || file.mimetype !== "application/pdf") {
    return "";
  }

  const buffer = await fs.readFile(file.path);
  const data = await pdf(buffer);
  return data.text || "";
}

export async function updateStudentProfile(req, res, next) {
  try {
    const skills = normalizeTerms(req.body.skills);
    const resumeText = await parseResume(req.file);
    if (!req.user.studentProfile?.resumeUrl && !req.file) {
      res.status(400);
      throw new Error("Upload a resume before completing your student profile");
    }

    const resumeData = req.file
      ? {
          resumeUrl: `/uploads/resumes/${req.file.filename}`,
          resumeOriginalName: req.file.originalname,
          resumeText
        }
      : {};

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        profileCompleted: true,
        studentProfile: {
          ...req.user.studentProfile,
          phone: req.body.phone,
          college: req.body.college,
          course: req.body.course,
          graduationYear: req.body.graduationYear,
          cgpa: req.body.cgpa,
          skills,
          ...resumeData
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getUserDashboard(req, res, next) {
  try {
    const activeRecruiters = await User.countDocuments({
      role: "recruiter",
      "recruiterProfile.isLive": true,
      "recruiterProfile.openForJobs": true
    });
    const applications = await Application.find({ user: req.user._id })
      .populate("job")
      .populate("recruiter", "name email recruiterProfile")
      .sort({ createdAt: -1 });
    const openJobs = await Job.find({ status: "open" })
      .populate("recruiter", "name email recruiterProfile")
      .sort({ createdAt: -1 });
    const recommendedJobs = openJobs
      .map((job) => ({
        job,
        match: calculateJobMatch(req.user.studentProfile || {}, job)
      }))
      .filter((item) => item.match.matched);
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate("metadata.job")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ activeRecruiters, applications, openJobs, recommendedJobs, notifications });
  } catch (error) {
    next(error);
  }
}

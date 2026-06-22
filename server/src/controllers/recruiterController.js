import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendApplicationStatusEmail } from "../utils/email.js";

export async function updateRecruiterProfile(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        profileCompleted: true,
        recruiterProfile: {
          companyName: req.body.companyName,
          designation: req.body.designation,
          website: req.body.website,
          phone: req.body.phone,
          isLive: Boolean(req.body.isLive),
          openForJobs: Boolean(req.body.openForJobs),
          companyDescription: req.body.companyDescription
        }
      },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getRecruiterDashboard(req, res, next) {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
    const applications = await Application.find({ recruiter: req.user._id })
      .populate("user", "name email studentProfile")
      .populate("job")
      .sort({ createdAt: -1 });
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate("metadata.job")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ jobs, applications, notifications });
  } catch (error) {
    next(error);
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.applicationId, recruiter: req.user._id },
      { status: req.body.status },
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("job");

    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    if (["shortlisted", "rejected", "selected"].includes(application.status)) {
      await Notification.create({
        recipient: application.user._id,
        type: "application_status",
        title: `Application ${application.status}`,
        message: `Your application for ${application.job.title} has been ${application.status}.`,
        metadata: {
          application: application._id,
          job: application.job._id
        }
      });
      await sendApplicationStatusEmail({
        to: application.user.email,
        name: application.user.name,
        jobTitle: application.job.title,
        companyName: application.job.companyName,
        status: application.status
      });
    }

    res.json({ application });
  } catch (error) {
    next(error);
  }
}

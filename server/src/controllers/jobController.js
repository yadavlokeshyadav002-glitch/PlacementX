import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { sendJobMatchEmail } from "../utils/email.js";
import { calculateJobMatch, normalizeTerms } from "../utils/match.js";

function canApply(studentProfile = {}, job) {
  if (job.minCgpa && Number(studentProfile.cgpa || 0) < job.minCgpa) {
    return false;
  }

  if (job.eligibleCourses?.length) {
    const studentCourse = String(studentProfile.course || "").toLowerCase();
    return job.eligibleCourses
      .map((course) => course.toLowerCase())
      .some((course) => studentCourse.includes(course) || course.includes(studentCourse));
  }

  return true;
}

export async function createJob(req, res, next) {
  try {
    const recruiterProfile = req.user.recruiterProfile || {};
    if (!recruiterProfile.companyName) {
      res.status(400);
      throw new Error("Complete recruiter profile before posting jobs");
    }

    const job = await Job.create({
      recruiter: req.user._id,
      title: req.body.title,
      companyName: recruiterProfile.companyName,
      description: req.body.description,
      location: req.body.location,
      jobType: req.body.jobType,
      salaryRange: req.body.salaryRange,
      skills: normalizeTerms(req.body.skills),
      criteria: normalizeTerms(req.body.criteria),
      minCgpa: req.body.minCgpa,
      eligibleCourses: normalizeTerms(req.body.eligibleCourses),
      matchThreshold: req.body.matchThreshold,
      status: req.body.status,
      deadline: req.body.deadline
    });

    const eligibleUsers = await User.find({
      role: "user",
      profileCompleted: true,
      "studentProfile.resumeUrl": { $exists: true, $ne: "" }
    });

    await Promise.all(
      eligibleUsers.map(async (user) => {
        const match = calculateJobMatch(user.studentProfile || {}, job);
        if (match.matched && canApply(user.studentProfile || {}, job)) {
          await sendJobMatchEmail({
            to: user.email,
            name: user.name,
            job,
            score: match.score
          });
        }
      })
    );

    res.status(201).json({ job });
  } catch (error) {
    next(error);
  }
}

export async function listJobs(_req, res, next) {
  try {
    const jobs = await Job.find()
      .populate("recruiter", "name email recruiterProfile")
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    next(error);
  }
}

export async function applyForJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId).populate("recruiter");

    if (!job || job.status !== "open") {
      res.status(404);
      throw new Error("Open job not found");
    }

    if (!req.user.profileCompleted || !req.user.studentProfile?.resumeUrl) {
      res.status(400);
      throw new Error("Complete profile and upload resume before applying");
    }

    const recruiterProfile = job.recruiter.recruiterProfile || {};
    if (!recruiterProfile.isLive || !recruiterProfile.openForJobs) {
      res.status(400);
      throw new Error("Recruiter is not currently open for jobs");
    }

    if (!canApply(req.user.studentProfile, job)) {
      res.status(400);
      throw new Error("Your profile does not satisfy this job's eligibility criteria");
    }

    const match = calculateJobMatch(req.user.studentProfile, job);
    const application = await Application.create({
      user: req.user._id,
      job: job._id,
      recruiter: job.recruiter._id,
      matchScore: match.score,
      matchedTerms: match.matchedTerms,
      coverNote: req.body.coverNote
    });

    if (match.matched) {
      await sendJobMatchEmail({
        to: req.user.email,
        name: req.user.name,
        job,
        score: match.score
      });
    }

    res.status(201).json({ application });
  } catch (error) {
    if (error.code === 11000) {
      res.status(409);
      return next(new Error("You have already applied for this job"));
    }

    return next(error);
  }
}

export async function updateJob(req, res, next) {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.jobId, recruiter: req.user._id },
      {
        title: req.body.title,
        description: req.body.description,
        location: req.body.location,
        jobType: req.body.jobType,
        salaryRange: req.body.salaryRange,
        skills: normalizeTerms(req.body.skills),
        criteria: normalizeTerms(req.body.criteria),
        minCgpa: req.body.minCgpa,
        eligibleCourses: normalizeTerms(req.body.eligibleCourses),
        matchThreshold: req.body.matchThreshold,
        status: req.body.status,
        deadline: req.body.deadline
      },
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

export async function updateRecruiterJobStatus(req, res, next) {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.jobId, recruiter: req.user._id },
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

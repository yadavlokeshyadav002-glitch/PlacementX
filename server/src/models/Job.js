import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    companyName: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    location: String,
    jobType: {
      type: String,
      enum: ["internship", "full-time", "part-time", "contract"],
      default: "full-time"
    },
    salaryRange: String,
    skills: [String],
    criteria: [String],
    minCgpa: Number,
    eligibleCourses: [String],
    matchThreshold: {
      type: Number,
      default: 60
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open"
    },
    deadline: Date
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;

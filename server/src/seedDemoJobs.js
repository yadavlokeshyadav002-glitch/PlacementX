import dotenv from "dotenv";
import mongoose from "mongoose";
import Application from "./models/Application.js";
import Job from "./models/Job.js";
import Notification from "./models/Notification.js";
import User from "./models/User.js";
import { calculateJobMatch } from "./utils/match.js";

dotenv.config();

const demoJobs = [
  {
    title: "Frontend React Developer",
    description: "Build responsive placement and gaming dashboards with React, REST APIs, and reusable components.",
    location: "Remote",
    jobType: "full-time",
    salaryRange: "6-9 LPA",
    skills: ["react", "javascript", "css", "api"],
    criteria: ["react", "javascript", "frontend"],
    minCgpa: 6.5,
    eligibleCourses: ["btech", "bca", "mca"],
    matchThreshold: 60
  },
  {
    title: "Backend Node.js Developer",
    description: "Create secure APIs, authentication flows, job application services, and MongoDB models.",
    location: "Bengaluru",
    jobType: "full-time",
    salaryRange: "7-11 LPA",
    skills: ["node", "express", "mongodb", "jwt"],
    criteria: ["node", "api", "database"],
    minCgpa: 6.8,
    eligibleCourses: ["btech", "mca"],
    matchThreshold: 65
  },
  {
    title: "MERN Stack Intern",
    description: "Work across React, Node, Express, and MongoDB to improve portal features and admin tooling.",
    location: "Hybrid",
    jobType: "internship",
    salaryRange: "20k/month",
    skills: ["react", "node", "mongodb", "express"],
    criteria: ["mern", "javascript", "git"],
    minCgpa: 6,
    eligibleCourses: ["btech", "bca", "mca"],
    matchThreshold: 55
  },
  {
    title: "Game UI Developer",
    description: "Design interactive menus, profile screens, leaderboard views, and live game interfaces.",
    location: "Pune",
    jobType: "full-time",
    salaryRange: "5-8 LPA",
    skills: ["react", "css", "animation", "javascript"],
    criteria: ["ui", "frontend", "animation"],
    minCgpa: 6,
    eligibleCourses: ["btech", "bca", "design"],
    matchThreshold: 55
  },
  {
    title: "QA Automation Engineer",
    description: "Write automated tests for web flows, APIs, login, job applications, and recruiter dashboards.",
    location: "Noida",
    jobType: "full-time",
    salaryRange: "5-7 LPA",
    skills: ["testing", "selenium", "javascript", "api"],
    criteria: ["qa", "automation", "test cases"],
    minCgpa: 6.2,
    eligibleCourses: ["btech", "bca", "mca"],
    matchThreshold: 55
  },
  {
    title: "Database Engineer Intern",
    description: "Assist with MongoDB schemas, indexes, reporting queries, and application data quality.",
    location: "Remote",
    jobType: "internship",
    salaryRange: "18k/month",
    skills: ["mongodb", "database", "node", "aggregation"],
    criteria: ["mongodb", "schema", "queries"],
    minCgpa: 6.5,
    eligibleCourses: ["btech", "mca"],
    matchThreshold: 60
  },
  {
    title: "DevOps Trainee",
    description: "Support deployment, environment configuration, logs, CI checks, and release workflows.",
    location: "Gurugram",
    jobType: "internship",
    salaryRange: "22k/month",
    skills: ["git", "docker", "linux", "ci"],
    criteria: ["devops", "deployment", "linux"],
    minCgpa: 6,
    eligibleCourses: ["btech", "mca"],
    matchThreshold: 50
  },
  {
    title: "Product Analyst",
    description: "Analyze placement and product usage metrics, recruiter activity, and candidate conversion funnels.",
    location: "Mumbai",
    jobType: "full-time",
    salaryRange: "6-8 LPA",
    skills: ["excel", "sql", "analytics", "communication"],
    criteria: ["analysis", "reporting", "sql"],
    minCgpa: 6.5,
    eligibleCourses: ["btech", "bba", "mba", "mca"],
    matchThreshold: 55
  },
  {
    title: "Technical Support Engineer",
    description: "Handle student and recruiter support tickets, debug login issues, and document platform workflows.",
    location: "Remote",
    jobType: "full-time",
    salaryRange: "4-6 LPA",
    skills: ["communication", "troubleshooting", "api", "documentation"],
    criteria: ["support", "debugging", "communication"],
    minCgpa: 5.8,
    eligibleCourses: ["btech", "bca", "mca", "bba"],
    matchThreshold: 50
  },
  {
    title: "Security Intern",
    description: "Review authentication, password hashing, route permissions, upload handling, and basic API security.",
    location: "Hyderabad",
    jobType: "internship",
    salaryRange: "25k/month",
    skills: ["security", "jwt", "node", "testing"],
    criteria: ["security", "authentication", "api"],
    minCgpa: 7,
    eligibleCourses: ["btech", "mca"],
    matchThreshold: 65
  }
];

const demoRecruiters = [
  {
    name: "Riya Kapoor",
    email: "recruiter@placementx.local",
    password: "Recruiter@123",
    recruiterProfile: {
      companyName: "TechNova Labs",
      designation: "Talent Acquisition Lead",
      website: "https://technova.example",
      phone: "9876543210",
      isLive: true,
      openForJobs: true,
      companyDescription: "A product engineering company hiring MERN, QA, DevOps, and analytics talent."
    }
  },
  {
    name: "Aman Verma",
    email: "recruiter2@placementx.local",
    password: "Recruiter@123",
    recruiterProfile: {
      companyName: "CampusBridge Solutions",
      designation: "Recruitment Manager",
      website: "https://campusbridge.example",
      phone: "9876501234",
      isLive: true,
      openForJobs: true,
      companyDescription: "A campus hiring partner focused on internships and entry-level technology roles."
    }
  }
];

const demoStudents = [
  {
    name: "Ananya Sharma",
    email: "student@placementx.local",
    password: "Student@123",
    studentProfile: {
      phone: "9123456780",
      college: "Indian Institute of Technology Delhi",
      course: "BTech Computer Science",
      graduationYear: 2026,
      cgpa: 8.7,
      skills: ["react", "javascript", "css", "node", "mongodb", "api"],
      resumeUrl: "/uploads/resumes/demo-ananya-resume.pdf",
      resumeOriginalName: "ananya-sharma-resume.pdf",
      resumeText: "React JavaScript CSS Node Express MongoDB API frontend backend MERN git testing"
    }
  },
  {
    name: "Kabir Singh",
    email: "student2@placementx.local",
    password: "Student@123",
    studentProfile: {
      phone: "9123409876",
      college: "Vellore Institute of Technology",
      course: "MCA",
      graduationYear: 2025,
      cgpa: 7.9,
      skills: ["node", "express", "mongodb", "jwt", "testing", "security"],
      resumeUrl: "/uploads/resumes/demo-kabir-resume.pdf",
      resumeOriginalName: "kabir-singh-resume.pdf",
      resumeText: "Node Express MongoDB JWT API database authentication security backend testing"
    }
  },
  {
    name: "Meera Nair",
    email: "student3@placementx.local",
    password: "Student@123",
    studentProfile: {
      phone: "9988776655",
      college: "University of Delhi",
      course: "BBA",
      graduationYear: 2026,
      cgpa: 7.4,
      skills: ["excel", "sql", "analytics", "communication", "reporting"],
      resumeUrl: "/uploads/resumes/demo-meera-resume.pdf",
      resumeOriginalName: "meera-nair-resume.pdf",
      resumeText: "Excel SQL analytics reporting communication analysis dashboard product metrics"
    }
  }
];

async function ensureRecruiter(seed) {
  let user = await User.findOne({ email: seed.email });
  if (!user) {
    user = await User.create({
      name: seed.name,
      email: seed.email,
      password: seed.password,
      role: "recruiter",
      emailVerified: true,
      profileCompleted: true,
      recruiterProfile: seed.recruiterProfile
    });
    return user;
  }

  user.name = seed.name;
  user.role = "recruiter";
  user.emailVerified = true;
  user.loginOtp = undefined;
  user.profileCompleted = true;
  user.recruiterProfile = seed.recruiterProfile;
  await user.save();
  return user;
}

async function ensureStudent(seed) {
  let user = await User.findOne({ email: seed.email });
  if (!user) {
    user = await User.create({
      name: seed.name,
      email: seed.email,
      password: seed.password,
      role: "user",
      emailVerified: true,
      profileCompleted: true,
      studentProfile: seed.studentProfile
    });
    return user;
  }

  user.name = seed.name;
  user.role = "user";
  user.emailVerified = true;
  user.loginOtp = undefined;
  user.profileCompleted = true;
  user.studentProfile = seed.studentProfile;
  await user.save();
  return user;
}

async function seedDemoJobs() {
  await mongoose.connect(process.env.MONGO_URI);

  const recruiters = [];
  for (const recruiterSeed of demoRecruiters) {
    recruiters.push(await ensureRecruiter(recruiterSeed));
  }

  const students = [];
  for (const studentSeed of demoStudents) {
    students.push(await ensureStudent(studentSeed));
  }

  await Job.deleteMany({
    title: { $in: demoJobs.map((job) => job.title) }
  });
  await Application.deleteMany({ user: { $in: students.map((student) => student._id) } });
  await Notification.deleteMany({ recipient: { $in: [...students, ...recruiters].map((user) => user._id) } });

  const deadline = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const createdJobs = await Job.insertMany(
    demoJobs.map((job, index) => {
      const recruiter = recruiters[index % recruiters.length];
      return {
      ...job,
      recruiter: recruiter._id,
      companyName: recruiter.recruiterProfile.companyName || recruiter.name,
      status: "open",
      deadline
      };
    })
  );

  const createdApplications = [];
  for (const student of students) {
    const matchingJobs = createdJobs
      .map((job) => ({ job, match: calculateJobMatch(student.studentProfile, job) }))
      .filter(({ job, match }) => {
        const cgpaOk = !job.minCgpa || Number(student.studentProfile.cgpa || 0) >= Number(job.minCgpa);
        const courseOk =
          !job.eligibleCourses?.length ||
          job.eligibleCourses.some((course) => {
            const studentCourse = String(student.studentProfile.course || "").toLowerCase();
            return studentCourse.includes(course) || course.includes(studentCourse);
          });
        return match.matched && cgpaOk && courseOk;
      })
      .slice(0, 3);

    for (const { job, match } of matchingJobs) {
      const status = match.score >= 80 ? "shortlisted" : "applied";
      const application = await Application.create({
        user: student._id,
        recruiter: job.recruiter,
        job: job._id,
        status,
        matchScore: match.score,
        matchedTerms: match.matchedTerms,
        coverNote: "Demo application created for university deployment review."
      });
      createdApplications.push(application);
      await Notification.create({
        recipient: student._id,
        type: status === "shortlisted" ? "application_status" : "job_match",
        title: status === "shortlisted" ? "Application shortlisted" : "Job match found",
        message:
          status === "shortlisted"
            ? `Your demo application for ${job.title} has been shortlisted.`
            : `Your profile matches ${job.title} with a ${match.score}% score.`,
        metadata: {
          application: application._id,
          job: job._id
        }
      });
    }
  }

  console.log(`Created/updated recruiters: ${recruiters.length}`);
  recruiters.forEach((recruiter) => console.log(`- ${recruiter.name} <${recruiter.email}>`));
  console.log(`Created/updated students: ${students.length}`);
  students.forEach((student) => console.log(`- ${student.name} <${student.email}>`));
  console.log(`Created jobs: ${createdJobs.length}`);
  createdJobs.forEach((job) => console.log(`- ${job.title}`));
  console.log(`Created applications: ${createdApplications.length}`);

  await mongoose.disconnect();
}

seedDemoJobs().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});

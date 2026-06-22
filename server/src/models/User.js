import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    authProvider: {
      type: String,
      enum: ["local", "google", "facebook"],
      default: "local"
    },
    emailVerified: {
      type: Boolean,
      default: false
    },
    loginOtp: {
      code: String,
      expiresAt: Date
    },
    role: {
      type: String,
      enum: ["admin", "user", "recruiter"],
      required: true,
      default: "user"
    },
    profileCompleted: {
      type: Boolean,
      default: false
    },
    blacklist: {
      isBlacklisted: {
        type: Boolean,
        default: false
      },
      type: {
        type: String,
        enum: ["temporary", "permanent", null],
        default: null
      },
      until: Date,
      reason: String,
      blacklistedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      blacklistedAt: Date
    },
    studentProfile: {
      phone: String,
      college: String,
      course: String,
      graduationYear: Number,
      cgpa: Number,
      skills: [String],
      resumeUrl: String,
      resumeOriginalName: String,
      resumeText: String
    },
    recruiterProfile: {
      companyName: String,
      designation: String,
      website: String,
      phone: String,
      isLive: {
        type: Boolean,
        default: false
      },
      openForJobs: {
        type: Boolean,
        default: false
      },
      companyDescription: String
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.index(
  { role: 1 },
  {
    unique: true,
    partialFilterExpression: { role: "admin" }
  }
);

const User = mongoose.model("User", userSchema);

export default User;

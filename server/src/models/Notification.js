import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    type: {
      type: String,
      enum: ["blacklist", "unblacklist", "application_status", "job_match", "system"],
      default: "system"
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    metadata: {
      application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application"
      },
      job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
      }
    },
    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;

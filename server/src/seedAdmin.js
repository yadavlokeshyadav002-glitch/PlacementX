import dotenv from "dotenv";
import User from "./models/User.js";
import { connectDb } from "./utils/db.js";

dotenv.config();

async function seedAdmin() {
  await connectDb();

  const email = process.env.ADMIN_EMAIL || "admin@placementx.local";
  const existingAdmin = await User.findOne({ role: "admin" });

  if (existingAdmin) {
    if (!existingAdmin.emailVerified) {
      existingAdmin.emailVerified = true;
      existingAdmin.loginOtp = undefined;
      await existingAdmin.save();
      console.log(`Admin marked verified: ${existingAdmin.email}`);
    }
    console.log(`Admin already exists: ${existingAdmin.email}`);
    process.exit(0);
  }

  await User.create({
    name: process.env.ADMIN_NAME || "PlacementX Admin",
    email,
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
    role: "admin",
    emailVerified: true,
    profileCompleted: true
  });

  console.log(`Admin created: ${email}`);
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error(error);
  process.exit(1);
});

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { connectDB } from "../db.js";
import { makeAdmin } from "../repositories/userRepository.js";

const username = (
  process.argv[2] || process.env.ADMIN_USERNAME || "admin"
).trim();

const password = process.argv[3] || process.env.ADMIN_PASSWORD;

async function seedAdmin() {
  try {
    if (!username || !password || password.length < 6) {
      throw new Error(
        "Provide an admin username and a password of at least 6 characters."
      );
    }

    await connectDB();

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await makeAdmin({
      username,
      passwordHash,
    });

    console.log(`Admin account ready: ${admin.username}`);
  } catch (error) {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

await seedAdmin();
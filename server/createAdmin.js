import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline";

import User from "./models/User.js";

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("\n--- RentEase Admin Account Creation ---\n");

        const name = await ask("Enter admin name: ");
        const email = (await ask("Enter admin email: ")).trim().toLowerCase();
        const phone = await ask("Enter admin phone (10 digits): ");
        const password = await ask("Enter admin password: ");

        if (!name.trim() || !email || !phone || !password) {
            throw new Error("All fields are required.");
        }

        if (!/^\d{10}$/.test(phone)) {
            throw new Error("Phone number must contain exactly 10 digits.");
        }

        if (password.length < 6) {
            throw new Error("Password must contain at least 6 characters.");
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("An account with this email already exists.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = await User.create({
            name: name.trim(),
            email,
            phone,
            password: hashedPassword,
            role: "admin",
            isActive: true
        });

        console.log("\nAdmin account created successfully!");

        console.log({
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            isActive: admin.isActive
        });

    } catch (error) {
        console.error("\nAdmin creation failed:", error.message);

    } finally {
        rl.close();
        await mongoose.disconnect();
    }
};

createAdmin();
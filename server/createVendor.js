import dotenv from "dotenv";
import readline from "readline";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import User from "./models/User.js";

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askQuestion = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

const createVendor = async () => {
    try {
        console.log("\n========== RentEase Vendor Setup ==========\n");

        const name = await askQuestion("Enter vendor name: ");
        const email = await askQuestion("Enter vendor email: ");
        const phone = await askQuestion("Enter 10-digit phone number: ");
        const address = await askQuestion("Enter vendor address: ");
        const password = await askQuestion("Enter vendor password: ");

        if (!name.trim() || !email.trim() || !phone.trim() || !password) {
            throw new Error("All fields are required.");
        }

        if (!/^\d{10}$/.test(phone.trim())) {
            throw new Error("Enter a valid 10-digit phone number.");
        }

        if (password.length < 6) {
            throw new Error("Password must contain at least 6 characters.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            throw new Error("Enter a valid email address.");
        }

        await connectDB();

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            throw new Error("This email is already registered.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const vendor = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            address: address.trim(),
            password: hashedPassword,
            role: "vendor"
        });

        console.log("\n========== Vendor Created Successfully! ==========");
        console.log("Vendor Name:", vendor.name);
        console.log("Vendor Email:", vendor.email);
        console.log("Vendor Role:", vendor.role);
        console.log("Vendor ID:", vendor._id);
        console.log("==================================================\n");

    } catch (error) {
        console.error("\nVendor Creation Failed:", error.message);
    } finally {
        rl.close();
        process.exit();
    }
};

createVendor();
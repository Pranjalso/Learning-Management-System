/**
 * Database Seed Script
 *
 * Creates:
 * - Admin user (admin@buildbeyondstudio.com / Admin@1234)
 * - Two courses: WD001, MERN001
 *
 * Usage:
 *   1. Ensure MONGODB_URI is set in .env.local
 *   2. Run: node --experimental-vm-modules node_modules/.bin/tsx lib/db/seed.ts
 *   OR:  npm run seed
 */


import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

// Manually load .env.local since dotenv isn't available
function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

async function seed() {
  loadEnv();

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<user>')) {
    throw new Error(
      'MONGODB_URI not configured. Update .env.local with your real MongoDB connection string.'
    );
  }

  await mongoose.connect(uri, { family: 4 });
  console.log('✅ Connected to MongoDB');

  // Dynamic imports after env is set
  const { default: User } = await import('../models/User.js');
  const { default: Course } = await import('../models/Course.js');
  const { hashPassword } = await import('../utils/password.js');

  // ── Admin user ────────────────────────────────────────────────────────────
  const adminEmail = 'admin@buildbeyond.com';
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Test Admin',
      email: adminEmail,
      phone: '0000000000',
      password: await hashPassword('Admin@123'),
      role: 'admin',
      isActive: true,
      mustChangePassword: false,
    });
    console.log(`✅ Admin created: ${adminEmail} / Admin@123`);
  } else {
    console.log(`⏭️  Admin already exists: ${adminEmail}`);
  }

  // ── Teacher user ──────────────────────────────────────────────────────────
  const teacherEmail = 'teacher@buildbeyond.com';
  let teacherUser = await User.findOne({ email: teacherEmail });
  if (!teacherUser) {
    teacherUser = await User.create({
      name: 'Test Teacher',
      email: teacherEmail,
      phone: '1111111111',
      password: await hashPassword('Teacher@123'),
      role: 'teacher',
      isActive: true,
      mustChangePassword: false,
    });
    console.log(`✅ Teacher created: ${teacherEmail} / Teacher@123`);
  } else {
    console.log(`⏭️  Teacher already exists: ${teacherEmail}`);
  }

  // ── Student user ──────────────────────────────────────────────────────────
  const studentEmail = 'student@buildbeyond.com';
  let studentUser = await User.findOne({ email: studentEmail });
  if (!studentUser) {
    studentUser = await User.create({
      name: 'Test Student',
      email: studentEmail,
      phone: '2222222222',
      password: await hashPassword('Student@123'),
      role: 'student',
      isActive: true,
      mustChangePassword: false,
    });
    console.log(`✅ Student created: ${studentEmail} / Student@123`);
  } else {
    console.log(`⏭️  Student already exists: ${studentEmail}`);
  }

  // ── Courses ───────────────────────────────────────────────────────────────
  const courses = [
    {
      courseId: 'WD001',
      name: 'Web Development Program',
      duration: 90,
      description: 'A comprehensive 90-day web development bootcamp.',
    },
    {
      courseId: 'MERN001',
      name: 'MERN Stack Program',
      duration: 90,
      description: 'A 90-day deep dive into MongoDB, Express, React, and Node.js.',
    },
  ];

  for (const courseData of courses) {
    const existingCourse = await Course.findOne({ courseId: courseData.courseId });
    if (!existingCourse) {
      await Course.create(courseData);
      console.log(`✅ Course created: ${courseData.courseId}`);
    } else {
      console.log(`⏭️  Course exists: ${courseData.courseId}`);
    }
  }

  await mongoose.disconnect();
  console.log('\n🎉 Seed done! Login: admin@buildbeyondstudio.com / Admin@1234');
  process.exit(0);
}

seed().catch((err: Error) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});

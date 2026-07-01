import * as XLSX from 'xlsx';
import { batchNameGenerator } from './batch.service';
import { sendEmail, welcomeEmailTemplate } from './email.service';
import { generatePassword, hashPassword } from '@/lib/utils/password';
import User from '@/lib/models/User';
import Batch from '@/lib/models/Batch';
import Course from '@/lib/models/Course';
import Revenue from '@/lib/models/Revenue';
import mongoose from 'mongoose';

interface ExcelRow {
  Name: string;
  Email: string;
  Phone: string;
  'Course ID': string;
}

export interface BulkUploadResult {
  batchName: string;
  totalRows: number;
  newStudents: number;
  existingStudents: number;
  errors: string[];
}

export async function processExcelUpload(
  fileBuffer: Buffer,
  feeAmount?: number
): Promise<BulkUploadResult> {
  // 1. Parse Excel
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const rows: ExcelRow[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  if (rows.length === 0) throw new Error('Excel file is empty');

  // 2. Validate required columns
  const requiredColumns = ['Name', 'Email', 'Phone', 'Course ID'];
  const columns = Object.keys(rows[0]);
  const missing = requiredColumns.filter((col) => !columns.includes(col));
  if (missing.length > 0) throw new Error(`Missing columns: ${missing.join(', ')}`);

  // 3. Resolve course from first row
  const courseIdStr = rows[0]['Course ID']?.toString().trim().toUpperCase();
  const course = await Course.findOne({ courseId: courseIdStr });
  if (!course) throw new Error(`Course not found: ${courseIdStr}`);

  // 4. Generate a new batch for this upload
  const batchName = await batchNameGenerator();
  const batch = await Batch.create({
    batchName,
    courseId: course._id,
    studentCount: 0,
  });

  const portalUrl = process.env.PORTAL_URL ?? 'https://portal.buildbeyondstudio.com';
  let newStudents = 0;
  let existingStudents = 0;
  const errors: string[] = [];

  for (const row of rows) {
    try {
      const email = row.Email?.toString().toLowerCase().trim();
      if (!email || !email.includes('@')) {
        errors.push(`Row skipped — invalid email: ${row.Email}`);
        continue;
      }

      let student = await User.findOne({ email, role: 'student' });

      if (student) {
        // Existing student — add to new batch if not already enrolled
        const alreadyEnrolled = student.enrolledCourses.some(
          (ec) => ec.batchId.toString() === String(batch._id)
        );
        if (!alreadyEnrolled) {
          student.enrolledCourses.push({
            courseId: course._id as mongoose.Types.ObjectId,
            batchId: batch._id as mongoose.Types.ObjectId,
            enrolledDate: new Date(),
            feePaid: feeAmount ?? 0,
          });
          await student.save();
        }
        existingStudents++;
      } else {
        // New student — create account
        const password = generatePassword();
        student = await User.create({
          name: row.Name?.toString().trim(),
          email,
          phone: row.Phone?.toString().trim(),
          password: await hashPassword(password),
          role: 'student',
          mustChangePassword: true,
          enrolledCourses: [
            {
              courseId: course._id,
              batchId: batch._id,
              enrolledDate: new Date(),
              feePaid: feeAmount ?? 0,
            },
          ],
        });

        newStudents++;

        // Fire welcome email (non-blocking on failure)
        sendEmail(
          student.email,
          'Welcome to Build Beyond Studio!',
          welcomeEmailTemplate({
            name: student.name,
            courseName: course.name,
            courseId: course.courseId,
            batchName: batch.batchName,
            whatsappLink: batch.whatsappGroupLink || undefined,
            portalUrl,
            email: student.email,
            password,
          })
        ).catch((err) => console.error('[Excel Upload] Welcome email failed:', err));
      }

      // Record revenue
      if (feeAmount && feeAmount > 0) {
        await Revenue.create({
          studentId: student._id,
          courseId: course._id,
          batchId: batch._id,
          amount: feeAmount,
          enrollmentDate: new Date(),
        });
      }
    } catch (err: unknown) {
      errors.push(
        `Error for ${row.Name}: ${err instanceof Error ? err.message : 'Unknown error'}`
      );
    }
  }

  // Update batch student count
  const count = await User.countDocuments({
    role: 'student',
    'enrolledCourses.batchId': batch._id,
  });
  await Batch.findByIdAndUpdate(batch._id, { studentCount: count });

  return { batchName, totalRows: rows.length, newStudents, existingStudents, errors };
}

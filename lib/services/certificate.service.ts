import Certificate from '@/lib/models/Certificate';
import Batch from '@/lib/models/Batch';
import User from '@/lib/models/User';
import Course from '@/lib/models/Course';
import { sendEmail, certificateEmailTemplate } from './email.service';

/**
 * Generate a sequential certificate ID: CERT-2026-00001
 */
async function generateCertificateId(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await Certificate.countDocuments({
    certificateId: { $regex: `^CERT-${year}-` },
  });
  return `CERT-${year}-${String(count + 1).padStart(5, '0')}`;
}

export interface CertificateResult {
  studentId: string;
  studentName: string;
  certificateId: string;
  success: boolean;
  error?: string;
}

/**
 * Generate certificates for all students in a batch when it's marked complete.
 * PDF generation is stubbed — Drive upload is skipped.
 * Students receive an email with their certificate ID and verification link.
 */
export async function generateBatchCertificates(
  batchId: string
): Promise<CertificateResult[]> {
  const batch = await Batch.findById(batchId).populate<{ courseId: InstanceType<typeof Course> }>('courseId');
  if (!batch) throw new Error('Batch not found');

  const course = batch.courseId as InstanceType<typeof Course>;

  const students = await User.find({
    role: 'student',
    isActive: true,
    'enrolledCourses.batchId': batchId,
  });

  const portalUrl = process.env.PORTAL_URL ?? 'https://portal.buildbeyondstudio.com';
  const results: CertificateResult[] = [];

  for (const student of students) {
    try {
      // Check if certificate already exists for this student + batch
      const existing = await Certificate.findOne({
        studentId: student._id,
        batchId,
      });
      if (existing) {
        results.push({
          studentId: String(student._id),
          studentName: student.name,
          certificateId: existing.certificateId,
          success: true,
        });
        continue;
      }

      const certificateId = await generateCertificateId();
      const verificationUrl = `${portalUrl}/verify/${certificateId}`;
      const issueDate = new Date();

      // Save certificate record
      await Certificate.create({
        certificateId,
        studentId: student._id,
        courseId: course._id,
        batchId,
        issueDate,
        driveFileId: '',
        driveViewLink: '',
        verificationUrl,
      });

      // Send certificate email
      try {
        await sendEmail(
          student.email,
          `Your Certificate — ${course.name}`,
          certificateEmailTemplate({
            name: student.name,
            courseName: course.name,
            batchName: batch.batchName,
            certificateId,
            verificationUrl,
          })
        );
      } catch (emailErr) {
        console.error(`[Certificate] Email failed for ${student.email}:`, emailErr);
      }

      results.push({
        studentId: String(student._id),
        studentName: student.name,
        certificateId,
        success: true,
      });
    } catch (err: unknown) {
      results.push({
        studentId: String(student._id),
        studentName: student.name,
        certificateId: '',
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return results;
}

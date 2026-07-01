import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICertificate extends Document {
  _id: mongoose.Types.ObjectId;
  certificateId: string; // "CERT-2026-00001"
  studentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  issueDate: Date;
  driveFileId: string;
  driveViewLink: string;
  verificationUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: { type: String, required: true, unique: true, trim: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    issueDate: { type: Date, required: true },
    driveFileId: { type: String, default: '' },
    driveViewLink: { type: String, default: '' },
    verificationUrl: { type: String, required: true },
  },
  { timestamps: true }
);

CertificateSchema.index({ studentId: 1 });
CertificateSchema.index({ certificateId: 1 }, { unique: true });

const Certificate: Model<ICertificate> =
  mongoose.models.Certificate ??
  mongoose.model<ICertificate>('Certificate', CertificateSchema);

export default Certificate;

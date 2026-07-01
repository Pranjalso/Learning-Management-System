import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRevenue extends Document {
  _id: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  amount: number;
  enrollmentDate: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const RevenueSchema = new Schema<IRevenue>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    amount: { type: Number, required: true, min: 0 },
    enrollmentDate: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

RevenueSchema.index({ courseId: 1 });
RevenueSchema.index({ batchId: 1 });

const Revenue: Model<IRevenue> =
  mongoose.models.Revenue ?? mongoose.model<IRevenue>('Revenue', RevenueSchema);

export default Revenue;

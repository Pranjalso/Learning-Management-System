import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBatch extends Document {
  _id: mongoose.Types.ObjectId;
  batchName: string; // "JUN-2026-B1"
  courseId: mongoose.Types.ObjectId;
  teacherId?: mongoose.Types.ObjectId;
  whatsappGroupLink: string;
  status: 'active' | 'completed';
  studentCount: number;
  daysMarked: number;
  completedDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BatchSchema = new Schema<IBatch>(
  {
    batchName: { type: String, required: true, unique: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    whatsappGroupLink: { type: String, default: '' },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
      index: true,
    },
    studentCount: { type: Number, default: 0 },
    daysMarked: { type: Number, default: 0 },
    completedDate: { type: Date, default: null },
  },
  { timestamps: true }
);

BatchSchema.index({ courseId: 1, status: 1 });

const Batch: Model<IBatch> =
  mongoose.models.Batch ?? mongoose.model<IBatch>('Batch', BatchSchema);

export default Batch;

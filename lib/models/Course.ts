import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: string; // "WD001" | "MERN001"
  name: string;
  duration: number; // 90 days
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    courseId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    duration: { type: Number, required: true, default: 90 },
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Course: Model<ICourse> =
  mongoose.models.Course ?? mongoose.model<ICourse>('Course', CourseSchema);

export default Course;

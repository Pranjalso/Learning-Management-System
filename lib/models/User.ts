import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEnrolledCourse {
  courseId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  enrolledDate: Date;
  feePaid: number;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'admin' | 'teacher' | 'student';
  // Student-specific
  enrolledCourses: IEnrolledCourse[];
  // Teacher-specific
  assignedBatches: mongoose.Types.ObjectId[];
  // Common
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EnrolledCourseSchema = new Schema<IEnrolledCourse>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    enrolledDate: { type: Date, default: Date.now },
    feePaid: { type: Number, default: 0 },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: true,
      index: true,
    },
    // Student fields
    enrolledCourses: { type: [EnrolledCourseSchema], default: [] },
    // Teacher fields
    assignedBatches: [{ type: Schema.Types.ObjectId, ref: 'Batch', default: [] }],
    isActive: { type: Boolean, default: true },
    // Default: false - students won't be forced to change password on first login
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1, role: 1 });

const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema);

export default User;
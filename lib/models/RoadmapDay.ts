import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRoadmapDay extends Document {
  _id: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  dayNumber: number;
  topicTitle: string;
  topicDescription: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoadmapDaySchema = new Schema<IRoadmapDay>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    dayNumber: { type: Number, required: true, min: 1, max: 90 },
    topicTitle: { type: String, required: true, trim: true },
    topicDescription: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

// One day per course — enforce uniqueness
RoadmapDaySchema.index({ courseId: 1, dayNumber: 1 }, { unique: true });

const RoadmapDay: Model<IRoadmapDay> =
  mongoose.models.RoadmapDay ?? mongoose.model<IRoadmapDay>('RoadmapDay', RoadmapDaySchema);

export default RoadmapDay;

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBatchProgress extends Document {
  _id: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  dayNumber: number;
  isCompleted: boolean;
  markedBy?: mongoose.Types.ObjectId; // Teacher ID
  markedAt?: Date;
  zoomRecordingLink: string;
  createdAt: Date;
  updatedAt: Date;
}

const BatchProgressSchema = new Schema<IBatchProgress>(
  {
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    dayNumber: { type: Number, required: true, min: 1 },
    isCompleted: { type: Boolean, default: false },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    markedAt: { type: Date, default: null },
    zoomRecordingLink: { type: String, default: '' },
  },
  { timestamps: true }
);

// One progress entry per batch per day
BatchProgressSchema.index({ batchId: 1, dayNumber: 1 }, { unique: true });

const BatchProgress: Model<IBatchProgress> =
  mongoose.models.BatchProgress ??
  mongoose.model<IBatchProgress>('BatchProgress', BatchProgressSchema);

export default BatchProgress;

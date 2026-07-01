import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export const createCourseSchema = z.object({
  courseId: z.string().min(2).max(20).trim().toUpperCase(),
  name: z.string().min(2).max(100).trim(),
  duration: z.number().int().min(1).max(365),
  description: z.string().max(1000).trim().optional(),
});

export const updateCourseSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  duration: z.number().int().min(1).max(365).optional(),
  description: z.string().max(1000).trim().optional(),
  isActive: z.boolean().optional(),
});

export const createTeacherSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  email: z.string().email().toLowerCase().trim(),
  phone: z.string().min(10).max(15).trim(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  phone: z.string().min(10).max(15).trim().optional(),
  isActive: z.boolean().optional(),
});

export const updateBatchSchema = z.object({
  teacherId: z.string().optional(),
  status: z.enum(['active', 'completed']).optional(),
});

export const whatsappSchema = z.object({
  whatsappGroupLink: z.string().url(),
});

export const roadmapDaySchema = z.object({
  topicTitle: z.string().min(1).max(200).trim(),
  topicDescription: z.string().max(2000).trim().optional().default(''),
});

export const bulkRoadmapSchema = z.object({
  days: z.array(
    z.object({
      dayNumber: z.number().int().min(1).max(90),
      topicTitle: z.string().min(1).max(200).trim(),
      topicDescription: z.string().max(2000).trim().optional().default(''),
    })
  ),
});

export const progressMarkSchema = z.object({
  isCompleted: z.boolean(),
});

export const recordingSchema = z.object({
  zoomRecordingLink: z.string().url(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

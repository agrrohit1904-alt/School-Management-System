import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z
    .string()
    .regex(/^\+91[6-9]\d{9}$/, "Enter a valid Indian mobile number (+91XXXXXXXXXX)"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["PARENT", "TEACHER"]).optional().default("PARENT"),
});

export const admissionSchema = z.object({
  studentName: z.string().min(2, "Student name must be at least 2 characters"),
  classApplying: z.string().min(1, "Please select a class"),
  dob: z.string().min(1, "Date of birth is required"),
  parentName: z.string().min(2, "Parent/Guardian name is required"),
  parentPhone: z
    .string()
    .regex(/^\+91[6-9]\d{9}$/, "Enter a valid WhatsApp number starting with +91 (e.g. +919876543210)"),
  parentEmail: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Portal password must be at least 6 characters"),
  address: z.string().min(5, "Residential address is required"),
});

export const attendanceSubmitSchema = z.object({
  classId: z.string().min(1, "Class is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(["PRESENT", "ABSENT"]),
      })
    )
    .min(1, "At least one attendance record is required"),
});

export const marksEntrySchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  examTerm: z.string().min(1, "Exam term is required"),
  entries: z
    .array(
      z.object({
        subject: z.string().min(1),
        marksObtained: z.number().int().min(0).max(100),
        maxMarks: z.number().int().min(1).max(100).default(100),
        remarks: z.string().optional(),
      })
    )
    .min(1),
});

export const noticeSchema = z.object({
  title: z.string().min(3, "Notice title is required"),
  body: z.string().min(10, "Notice message must be at least 10 characters"),
  audience: z.string().min(1, "Audience filter is required"),
  channel: z.enum(["IN_APP", "WHATSAPP", "BOTH"]),
});

export const createFeeSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  title: z.string().min(3, "Fee title is required"),
  month: z.string().min(3, "Month is required"),
  amount: z.number().int().positive("Amount must be greater than 0"),
  dueDate: z.string().min(1, "Due date is required"),
});

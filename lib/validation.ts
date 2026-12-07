import { z } from "zod";
import { serviceNames } from "@/config/services";

export const timeWindows = ["First available", "Morning", "Midday", "Afternoon"] as const;

// One day of slack so server (UTC) and visitor (Pacific) clocks never disagree about "today".
const todayISO = () => {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const currentYear = new Date().getFullYear();

export const bookingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email"),
  vehicleYear: z.coerce.number().int().min(1950, "Check the year").max(currentYear + 2, "Check the year"),
  vehicleMake: z.string().trim().min(2, "Enter the make").max(40),
  vehicleModel: z.string().trim().min(1, "Enter the model").max(60),
  service: z.enum([...serviceNames, "Not sure / other"] as unknown as [string, ...string[]], { errorMap: () => ({ message: "Pick a service" }) }),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
    .refine((v) => v >= todayISO(), "Pick today or a future date"),
  preferredTime: z.enum(timeWindows, { errorMap: () => ({ message: "Pick a time window" }) }),
  description: z.string().trim().max(1500).optional().default(""),
  company: z.string().max(0).optional(), // honeypot — must stay empty
});

export type BookingInput = z.infer<typeof bookingSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().min(10, "Tell us a bit more").max(2000),
  company: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const statusUpdateSchema = z.object({
  status: z.enum(["confirmed", "rescheduled", "declined", "completed", "cancelled"]),
  confirmedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  confirmedTime: z.string().max(40).optional(),
  note: z.string().max(1000).optional(),
});

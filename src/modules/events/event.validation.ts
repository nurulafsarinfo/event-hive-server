import { z } from "zod";


export const create_event_validation = z.object({
    title: z.string().min(5, "Title must be at least 5 character"),
    description: z.string().min(10, "Description must be at least 10 character"),
    category: z.string()
            .min(2, "Please write at least 2 characters")
            .max(50, "Category cannot exceed 50 characters"),
    date: z.coerce.date(),
    location: z.string().min(5, "Location at least 5 character"),
    total_seats: z.number().int("Seats must be an integer").min(1, "Total seats must be greter than 0"),

    price: z.number().min(0, "Price must be 0 or greter").refine((value) => Number.isFinite(value) && Math.round(value * 100) === value * 100, "Price can have at most 2 decimal places")
});

export type TCreateEvent = z.infer<typeof create_event_validation>;
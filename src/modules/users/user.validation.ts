import { z } from "zod";

export const create_user_validation = z.object({
    name: z.string().min(3, "Name must be at least 3 character!"),
    email: z.string().email("Invalid email address!"),
    password: z.string().min(6, "Password must be at least 6 character!"),
    role: z.string().min(4, "Role must be Organizer or Attendee")
})


export const login_user_validation = z.object({
    email: z.string().email("Invalid email address!"),
    password: z.string().min(4, "Password must be at least 6 character!")
})
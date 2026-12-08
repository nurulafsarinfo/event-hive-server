export interface IUser {
    name: string,
    email: string,
    password: string,
    role?: "attendee" | "organizer"
}

export interface LUser {
    email: string,
    password: string,
}
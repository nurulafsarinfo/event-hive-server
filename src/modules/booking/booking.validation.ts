import { z } from "zod";

// Field	Constraint / Rules	Description
// id	Primary Key	Unique identifier for each booking
// event_id	Foreign Key (References events.id), Required	Links the booking to the event. Cancelled bookings are removed together with their event (cascade delete). Events with confirmed bookings cannot be deleted.
// attendee_id	Foreign Key (References users.id), Required	Links the booking to the attending user
// tickets_booked	Required, must be greater than 0	Number of seats reserved
// total_price	Required, decimal with 2 places	Automatically calculated as tickets_booked * event.price
// status	Default: confirmed, Required, must be confirmed or cancelled	Booking state
// created_at	Auto Timestamp	Booking creation timestamp
// updated_at	Auto Timestamp	Booking update timestamp


export const create_booking_validation = z.object({
    event_id: z.number().int().positive(),
    tickets_booked: z.number().int().positive()
})

export type t_booking = z.infer<typeof create_booking_validation>
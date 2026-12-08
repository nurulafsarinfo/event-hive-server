import { date } from "zod";
import { pool } from "../../config/db";
import App_error from "../../error/app_error";
import { event_repository } from "../events/event.repository";
import { event_service } from "../events/event.service";
import { bookings_repository } from "./booking.repository";
import type { t_booking } from "./booking.validation";

const create_booking_intodb = async (payload: t_booking, user_id: number) => {
    const { event_id, tickets_booked } = payload;

    const client = await pool.connect();

    let transection_started = false;

    try {
        await client.query("BEGIN");
        transection_started = true;

        const event = await event_repository.get_event_for_booking(event_id, client);

        if(!event){
            throw new App_error(404, "Event not found")
        }

        if(event.organizer_id === user_id) {
            throw new App_error(403, "Organizers cannot book their own events")
        }

        if(new Date(event.date).getTime() <=  Date.now()) {
            throw new App_error(400, "Event date has already passed")
        }

        if(event.available_seats < tickets_booked) {
            throw new App_error(400, "Insufficient seats")
        }

        const total_price = Number(event.price) * tickets_booked;

        const remaining_seats = event.available_seats - tickets_booked;

        const booking = await bookings_repository.create_booking({ user_id, event_id, tickets_booked, total_price }, client)
        
        await event_repository.update_event_seats(event_id, remaining_seats, client);

        await client.query("COMMIT");
        transection_started = false;

        return booking;


    } catch (error) {
        await client.query("ROLLBACK")
        throw error
    } finally {
        await client.release();
    }

}



const get_confirm_booking_count = async (event_id: number) => {
    const booked_tickets = bookings_repository.get_confirm_booking_count(event_id)

    return booked_tickets;
}


const get_all_bookings = async (user_id: number) => {
    const bookings = await bookings_repository.get_bookings(user_id);

    return bookings;
}



const cancel_booking_fromdb = async (user_id: number, booking_id: number) => {
    const booking = await bookings_repository.get_booking_by_id(booking_id);

    if(!booking) {
        throw new App_error(404, "Booking not found");
    }

    if(user_id !== booking.attendee_id) {
        throw new App_error(403, "Booking belongs to another user")
    }

    if(booking.status === "cancelled"){
        throw new App_error(409, "Booking already cancelled");
    }

    const event = await event_repository.get_event(booking.event_id);

    if(!event) {
        throw new App_error(404, "Event not found into booking")
    }

    if(new Date(event.date).getTime() <= Date.now() ) {
        throw new App_error(400, "Event already started. Can't cancel");
    }

    const result = await bookings_repository.cancel_booking(booking_id);

    return result
}

export const bookings_service = {
    create_booking_intodb,
    get_confirm_booking_count,
    get_all_bookings,
    cancel_booking_fromdb
}
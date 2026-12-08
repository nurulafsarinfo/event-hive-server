import App_error from "../../error/app_error";
import type { Organizer_id } from "../../utils/types";
import { bookings_controller } from "../booking/booking.controller";
import { bookings_service } from "../booking/booking.service";
import { user_repository } from "../users/user.repository";
import { event_repository } from './event.repository';
import type { TCreateEvent } from "./event.validation";

const create_event_into_db = async (payload: TCreateEvent, organizer_id: Organizer_id) => {

    const user = await user_repository.find_user_by_id(organizer_id);

    
    if(!user) {
        throw new App_error(404, "You are not eligible for creating event")
    }

    const result = await event_repository.create_event(payload, organizer_id);

    return result;

}



const get_all_events_fromdb = async (search?: string) => {
    const events = await event_repository.get_all_events(search);

    return events;
}


const get_single_event_fromdb = async (event_id: number) => {
    const result = await event_repository.get_event(event_id);

    return result;
}




const update_event_into_db = async (payload: any, event_id: number, user_id: number) => {

        const event = await event_service.get_single_event_fromdb(event_id);
        console.log("this evet is ", event);

        if(!event ){  
            throw new App_error(404, "This event not found")
        }

        if(event.organizer_id !== user_id) {
            throw new App_error(403, "You are not the owner this event" )
        }
    
        // title, description, category, date, location, total_seats, price

        const allowed_fileds = [
            "title", "description", "category", "date", "location", "total_seats", "price"
        ];

        const requested_fields = Object.keys(payload);

        if(requested_fields.length === 0) {
            throw new App_error(400, "Please provide at least one field to update");
        }


        const invalid_fields = requested_fields.filter(fileds => !allowed_fileds.includes(fileds));

        if(invalid_fields.length > 0) {
            throw new App_error(400, "Invalid update fields")
        }

        const update_payload = {...payload};

        if(payload.total_seats !== undefined) {
            const booked_tickets = await bookings_service.get_confirm_booking_count(event_id);
            const new_total_seats = Number(payload.total_seats);

            if(!Number.isInteger(new_total_seats) || new_total_seats <= 0) {
                throw new App_error(400, "Total seats must be a positive integer")
            };
            
            
            if( new_total_seats < booked_tickets ) {
                throw new App_error(400, "Total seats can't be less then already booked tickets")
            }

            const available_seats = new_total_seats - booked_tickets;

            update_payload.available_seats = available_seats;

        }

        const update_event = await event_repository.update_event(event_id, update_payload)

        return update_event;
}


const delete_event_fromdb = async (user_id: number , event_id: number) => {
    
    const event = await get_single_event_fromdb(event_id);

    if (!event) {
        throw new App_error(404, "Event not found")
    }

    if(event.organizer_id !== user_id) {
        throw new App_error(403, "You are not the owner this event")
    }

    const confirmed_bookings = await bookings_service.get_confirm_booking_count(event_id);

    if(confirmed_bookings > 0) {
        throw new App_error(400, "Event has confirmed bookings")
    }

    const result = await event_repository.delete_event(event_id);

    return result;
}




export const event_service = {
    create_event_into_db,
    get_all_events_fromdb,
    get_single_event_fromdb,
    update_event_into_db,
    delete_event_fromdb
}

import type {NextFunction, Request, Response} from "express"
import send_response from "../../utils/sendResponse";
import { event_service } from "./event.service";
import App_error from "../../error/app_error";


const create_event = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const organizer_id = req.user.id;
        console.log("organizer id", organizer_id);

        const result = await event_service.create_event_into_db(req.body, organizer_id);

        console.log("create_event result ", result);

        send_response(res, {
            status: 201,
            success: true,
            message: "Event Created Successfully",
            data: result
        })
        
    } catch (error) {
        next(error);
    }
}



const get_all_events = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const search = typeof req.query.search === "string" ? req.query.search : undefined ;

        const result = await event_service.get_all_events_fromdb(search);

        send_response(res, {
            status: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result
        })

    } catch (error) {
        next(error)
    }
}


const get_single_event = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const event_id = Number(req.params.id);

        if(!Number.isInteger(event_id) || event_id <= 0) {
            throw new App_error(400, "Invalid event id")
        }

        const event = await event_service.get_single_event_fromdb(event_id)

        send_response(res, {
            status: 200,
            success: true,
            message: "Event retrieved successfully",
            data: event
        })
    } catch (error) {
        next(error)
    }
}



const event_update = async (req: Request, res: Response, next: NextFunction) => {
    try{
        const event_id = Number(req.params.id);
        const user_id = req.user.id;

        console.log("user id", user_id)

        const new_data = req.body;

        console.log("event id", event_id);
        
        if(!Number.isInteger(event_id) || event_id <= 0) {
            throw new App_error(400, "Invalid event id");
        }

        if(!new_data || Object.keys(new_data).length === 0) {
            throw new App_error(400, "Empty body!")
        }

        const result = await event_service.update_event_into_db(req.body, event_id, user_id);

        send_response(res, {
            status: 200,
            success: true,
            message: "Event updated successfully",
            data: result
        })

    } catch (error) {
        next(error);
    }
}



const delete_event = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user_id = req.user.id;
        const event_id = Number(req.params.id);

        if (!Number.isInteger(event_id) || event_id <= 0) {
            throw new App_error(400, "Invalid event ID");
        }

        await event_service.delete_event_fromdb(user_id, event_id);

        send_response(res, {
            status: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        })
        
    } catch (error) {
        next(error)
    }
}


export const event_controller = {
    create_event,
    get_all_events,
    get_single_event,
    event_update,
    delete_event
}
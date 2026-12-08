import { Router } from "express";
import { bookings_controller } from "./booking.controller";
import validate_request from "../../middleware/validate_request";
import { create_booking_validation } from "./booking.validation";
import auth from "../../middleware/auth";

const router = Router();

router.post("/", auth("attendee", "organizer"), validate_request(create_booking_validation), bookings_controller.create_booking);
router.get("/", auth("attendee", "organizer"), bookings_controller.get_bookings);
router.patch("/:id/cancel", auth("attendee", "organizer"), bookings_controller.cancel_booking );

export const bookings_router = router;
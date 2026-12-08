import type { Request, Response, NextFunction } from "express";
import { bookings_service } from "./booking.service";
import send_response from "../../utils/sendResponse";
import App_error from "../../error/app_error";

const create_booking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user_id = req.user.id;
    const result = await bookings_service.create_booking_intodb(
      req.body,
      user_id,
    );

    send_response(res, {
      status: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const get_bookings = async ( req: Request, res: Response, next: NextFunction ) => {
  try {
    const user_id = req.user.id;

    const bookings = await bookings_service.get_all_bookings(user_id);

    send_response(res, {
      status: 200,
      success: true,
      message: "Bookings retrived successfully",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const cancel_booking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user_id = req.user.id;
    const booking_id = Number(req.params.id);

    if (!Number.isInteger(booking_id) || booking_id <= 0) {
      throw new App_error(400, "Invalid booking id");
    }

    const result = await bookings_service.cancel_booking_fromdb(
      user_id,
      booking_id,
    );

    send_response(res, {
      status: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookings_controller = {
  create_booking,
  get_bookings,
  cancel_booking,
};

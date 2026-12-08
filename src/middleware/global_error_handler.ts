import type { NextFunction, Request, Response } from "express";
import App_error from "../error/app_error";
import send_response from "../utils/sendResponse";
import jwt from "jsonwebtoken";

const global_error_handler = (err: any, req: Request, res: Response, next: NextFunction) => {

    console.log("global error", err)

    let status_code = 500;
    let message = "Internal Server Error from global err handler";


    if(err instanceof App_error){
        status_code = err.status_code;
        message = err.message
    } else if (err instanceof Error) {
        message = err.message
    } else if( err instanceof jwt.JsonWebTokenError) {
        status_code = 401,
        message = "Invalide authentication token."
    } else if (err instanceof jwt.TokenExpiredError) {
        status_code = 401,
        message = "Token has expired"
    }

    send_response(res, {
        status: status_code,
        success: false,
        message: message,
    })
}

export default global_error_handler;
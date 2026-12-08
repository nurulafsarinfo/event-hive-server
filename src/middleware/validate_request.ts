import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import send_response from "../utils/sendResponse";

const validate_request = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {

        const result = schema.safeParse(req.body);

        if(!result.success){
            send_response(res, {
                status: 400,
                success: false,
                message: "Validation failed!",
                error: result.error.issues
            })
        }

        req.body = result.data;

        next()
    }
}

export default validate_request;
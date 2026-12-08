import type { Request, Response, NextFunction } from "express";
import type { roles } from "../utils/types";
import App_error from "../error/app_error";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";
import send_response from "../utils/sendResponse";

const auth = (...roles: roles[] ) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
            
        const auth_header = req.headers.authorization;
        console.log("auth he - ", auth_header)
            
        if(!auth_header) {
            throw new App_error(401, "You are not authorized.");
        }

        const token = auth_header.startsWith("Bearer ") ? auth_header.split(" ")[1] : auth_header
        
        const decode = jwt.verify(token as string, config.jwt_secrete) as JwtPayload;

        const user = await pool.query(`
            SELECT * FROM users WHERE id=$1
        `, [decode.id])


        if(user.rowCount === 0) {
            return send_response(res, {
                status: 404,
                success: false,
                message: "User not found"
            })
        }

        if(roles.length && !roles.includes(user.rows[0].role) ) {
            return send_response(res, {
                status: 403,
                success: false,
                message: "Forbidden"
            })
        }
        
        req.user = decode;
       
        next();

    } catch (error) {
        next(error)
    }
        
    }
}

export default auth;
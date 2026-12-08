import bcrypt from "bcryptjs";
import type { IUser, LUser } from "./user.interface";
import { user_repository } from "./user.repository";
import send_response from "../../utils/sendResponse";
import App_error from "../../error/app_error";
import { pool } from "../../config/db";


const create_user_into_db = async (payload: IUser) => {

    const exists_user = await user_repository.find_user_by_email(payload.email);

    if(exists_user) {
        throw new App_error(409, "This user already exists!")
    }

    const result = await user_repository.create_user(payload)

    return result;
}



const login_user_into_db = async (payload: LUser ) => {
    const {email} = payload;

    const exist_user = await user_repository.find_user_by_email(email);

    if(!exist_user) {
        throw new App_error(404, "User not registered yet!")
    }

    const result = await user_repository.login_user(payload);

    return result
}




export const user_service = {
    create_user_into_db, 
    login_user_into_db,
    
}
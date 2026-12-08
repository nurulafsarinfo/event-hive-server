import bcrypt from "bcryptjs";
import type { IUser, LUser } from "./user.interface";
import { pool } from "../../config/db";
import App_error from "../../error/app_error";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from '../../config/env';



const create_user = async (payload: IUser) => {
    const {name, email, password, role} = payload;

    const hash_password = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING * 
    `, [name, email, hash_password, role]);

    delete result.rows[0].password;

    return result.rows[0];
} 


const find_user_by_email = async (email: string) => {
    const result = await pool.query(`
        SELECT * FROM users WHERE email=$1
    `, [email])

    return result.rows[0] || null;
}




const find_user_by_id = async (id: number) => {
    const result = await pool.query(`
        SELECT * FROM users WHERE id=$1
    `, [id])

    return result.rows[0] || null;
}




const login_user = async (payload: LUser) => {
    const {email, password} = payload;

    const user = await find_user_by_email(email);

    if(!user){
        throw new App_error(401, "Invalid Credentials")
    }

    const verify_pass = await bcrypt.compare(password, user.password);

    if(!verify_pass) {
        throw new App_error(401, "Invalid Credentials v_p")
    }

    const jwt_payload = {
        id: user.id,
        role: user.role
    }

    const options: SignOptions = {
        expiresIn : config.jwt_expires_in as SignOptions["expiresIn"] as number
    }

    const token = jwt.sign( jwt_payload, config.jwt_secrete, options )

    delete user.password

    return {token, user};

}

export const user_repository = {
    create_user,
    find_user_by_email,
    find_user_by_id,
    login_user,

}
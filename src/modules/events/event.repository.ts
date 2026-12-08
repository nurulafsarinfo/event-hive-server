import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import App_error from "../../error/app_error";
import type { Organizer_id } from "../../utils/types";
import type { TCreateEvent } from "./event.validation";
import { object } from "zod";

const create_event = async (
  payload: TCreateEvent,
  organizer_id: Organizer_id,
) => {
  const { title, description, category, location, date, total_seats, price } =
    payload;

  const result = await pool.query(
    `
  INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
  )
  VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
  RETURNING *
  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};



const get_all_events = async (search?: string) => {

    let result;

    if(search){
        result = await pool.query(`
            SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
        `, [`%${search}%`])
    } else {
        result = await pool.query(`
            SELECT * FROM events ORDER BY created_at DESC
        `)
    }

    return result.rows;
}


const get_event = async (event_id: number) => {
    // const event = await pool.query(`
    //     SELECT * FROM events WHERE id=$1
    // `, [event_id])

    const result = await pool.query(`
        SELECT e.*, 
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
            FROM events AS e
            JOIN users AS u
                ON e.organizer_id = u.id
            WHERE e.id = $1
    `, [event_id])

    if(result.rows.length === 0){
        throw new App_error(404, "Event not found")
    }

    return result.rows[0];
}


const get_event_for_booking = async (event_id: number, client: PoolClient) => {
    const result = await client.query(`
        SELECT * FROM events WHERE id=$1  FOR UPDATE
    `, [event_id]);

    return result.rows[0];
}

const update_event_seats = async (event_id: number, available_seats: number, client: PoolClient ) => {
    const result = await client.query(`
        UPDATE events
        SET available_seats = $1,
        updated_at = Now()
        WHERE id = $2
        RETURNING *
    `, [available_seats, event_id]);

    return result.rows[0];
}



const update_event = async (event_id: number, payload: Record<string, unknown>) => {
    const fields = Object.keys(payload);
    const values = Object.values(payload);

    const set_query = fields.map((field, index) => `${field} = $${index + 1}`).join(", ");

    const result = await pool.query(`
        UPDATE events SET ${set_query},
            updated_at = NOW()
        WHERE id = $${fields.length + 1}
        RETURNING *
    `, [...values, event_id]);

    return result.rows[0];
}

const delete_event = async (event_id: number) => {
    const result = await pool.query(`
        DELETE FROM events WHERE id = $1 RETURNING *
    `, [event_id]);

    return result.oid;
}



export const event_repository = {
  create_event,
  get_all_events,
  get_event,
  get_event_for_booking,
  update_event_seats,
  update_event,
  delete_event
};

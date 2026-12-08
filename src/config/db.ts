import { Pool } from "pg"
import config from "./env";

export const pool = new Pool({
    connectionString: config.connection_string,
    ssl: {
        rejectUnauthorized: true
    }
})

export const initDB = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(255) DEFAULT 'attendee',

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `)



        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id  SERIAL PRIMARY KEY ,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(20) NOT NULL,
                date TIMESTAMPTZ NOT NULL,
                location TEXT NOT NULL,
                total_seats INTEGER  CHECK(total_seats > 0) NOT NULL,
                available_seats INTEGER NOT NULL CHECK(available_seats >= 0 AND available_seats <= total_seats),
                price NUMERIC(10, 2) CHECK(price >= 0) NOT NULL,
                organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()

            )
        `)



            await pool.query(`
                CREATE TABLE IF NOT EXISTS bookings (
                    id SERIAL PRIMARY KEY,
                    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
                    attendee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    tickets_booked INTEGER CHECK(tickets_booked > 0) NOT NULL,
                    total_price NUMERIC(10, 2) NOT NULL ,
                    status VARCHAR(20) NOT NULL DEFAULT 'confirmed',

                    created_at TIMESTAMP DEFAULT NOW(),
                    updated_at TIMESTAMP DEFAULT NOW()
                )
            `)


        console.log("Database connected successfully!")
    } catch (error) {
        console.log("from db.ts error-", error)
    }
}
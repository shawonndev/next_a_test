import { Pool } from "pg"
import config from "./env";

const pool = new Pool({
    connectionString: config.DATABASE_URL
})


export const initDB = async () => {
    try {

        await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(250) NOT NULL,
        email VARCHAR(250) UNIQUE NOT NULL,
        password VARCHAR(250) NOT NULL,
        role VARCHAR(50) CHECK (role IN('organizer','attendee')) NOT NULL DEFAULT 'attendee',
        created_at TIMESTAMPTZ  DEFAULT NOW(),
        updated_at TIMESTAMPTZ  DEFAULT NOW()
        )
        `)

        await pool.query(`
        CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(50) NOT NULL,
        date TIMESTAMPTZ NOT NULL,
        location VARCHAR(150) NOT NULL,
        total_seats INT NOT NULL CHECK(total_seats >0),
        available_seats INT NOT NULL CHECK(available_seats >=0 AND total_seats >= available_seats),
        price NUMERIC(10,2) NOT NULL CHECK(price >=0),
        organizer_id INT NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ  DEFAULT NOW(),
        updated_at TIMESTAMPTZ  DEFAULT NOW()
        )
        `)

        await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings(
        id SERIAL PRIMARY KEY,
        event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INT NOT NULL REFERENCES users(id),
        tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
        total_price NUMERIC(14,2) NOT NULL CHECK(total_price >= 0),
        status VARCHAR(50) NOT NULL DEFAULT 'confirmed' CHECK( status IN('confirmed','cancelled')),
        created_at TIMESTAMPTZ  DEFAULT NOW(),
        updated_at TIMESTAMPTZ  DEFAULT NOW()
    )`)


    } catch (err) {
        console.log(err);

    }

}

export default pool

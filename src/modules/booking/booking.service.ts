import pool from "../../config/db";
import type { IbookingInfo } from "../../types";
import AppError from "../../utils/AppError";

const createBookingIntoDB = async (userId: string, payLoad: IbookingInfo) => {

    const { event_id, tickets_booked } = payLoad

    const event = await pool.query(`
        SELECT * FROM events WHERE id=$1
        `, [event_id])

    if (event.rowCount === 0) {
        throw new AppError(404, "Event not found")
    }

    if (event.rows[0].organizer_id === userId) {
        throw new AppError(403, "organizers cannot book their own events")
    }

    if (new Date(event.rows[0].date) < new Date()) {
        throw new AppError(400, "Bad Request,event already passed")
    }

    if (event.rows[0].available_seats < 1) {
        throw new AppError(400, "Bad Request,Sold Out ")
    }

    if (tickets_booked > event.rows[0].available_seats) {
        throw new AppError(400, "Bad Request,Insufficient seats")
    }

    const result = await pool.query(`
        INSERT INTO bookings(event_id,attendee_id,tickets_booked,total_price,status)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
        `, [event_id, userId, tickets_booked, tickets_booked * event.rows[0].price,  'confirmed'])

    await pool.query(`
        UPDATE events
        SET
        available_seats=COALESCE($1,available_seats),
        updated_at=NOW()
        WHERE id=$2
        `, [Number(event.rows[0].available_seats) - tickets_booked, event_id])

    return result.rows[0]
}


const getBookingsFromDB = async (userId: string) => {

    const bookings = await pool.query(`
        SELECT * FROM bookings WHERE attendee_id=$1 ORDER BY created_at DESC
        `, [userId])

    if (bookings.rowCount === 0) {
        return []
    }

    const result = await Promise.all(
        bookings.rows.map(async (booking) => {

            const event = await pool.query(`
            SELECT * FROM events WHERE id=$1
            `, [booking.event_id])

            const { id, title, date, location } = event.rows[0]

            delete booking.event_id
            delete booking.attendee_id
            delete booking.updated_at 
            return {
                id: booking.id,
                event: { id, title, date, location },
                ...booking
            }

        })
    )

    return await result
}

const cancelBookingFromDB = async (userId: string, bookingId: string) => {

    const booking = await pool.query(`
        SELECT * FROM bookings WHERE id=$1
        `, [bookingId])
    if (booking.rowCount === 0) {
        throw new AppError(404, "Booking not found")
    }
    if (booking.rows[0].attendee_id !== userId) {
        throw new AppError(403, "Booking belongs to another user")
    }

    if (booking.rows[0].status === "cancelled") {
        throw new AppError(409, "Booking Already Canceled")
    }

    const event = await pool.query(`
        SELECT date FROM events WHERE id=$1
        `, [booking.rows[0].event_id])

    if (new Date(event.rows[0].date) < new Date()) {
        throw new AppError(400, "Event already passed")
    }

    const result = await pool.query(`
        UPDATE bookings
        SET
        status='cancelled',
        updated_at=NOW()
        WHERE id=$1 RETURNING *
        `, [bookingId])

    await pool.query(`
        UPDATE events
        SET
        available_seats=available_seats+$1,
        updated_at=NOW()
        WHERE id=$2
        `, [booking.rows[0].tickets_booked, booking.rows[0].event_id])

    return result.rows[0]
}


export const bookingService = {
    createBookingIntoDB,
    getBookingsFromDB,
    cancelBookingFromDB,


}
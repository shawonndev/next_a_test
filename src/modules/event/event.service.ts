import pool from "../../config/db";
import AppError from "../../utils/AppError";

const createEventIntoDB = async (id: string, payLoad: any) => {




    const { title, description, category, date, location, total_seats, price } = payLoad
    const result = await pool.query(`
        INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `, [title, description, category, date, location, total_seats, total_seats, price, id])

    return result.rows[0]

}


const getEventsFromDB = async (search: string) => {

    console.log(search);



    let sql =`
        SELECT * FROM events  
        `
    let params: any = []

    if (search && search !== "") {
        sql =`
        SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1
        `
        params.push(`%${search}%`)
    }
    sql += `ORDER BY created_at DESC`
    let result = await pool.query(sql, params)

    return result.rows
}


const getSingelEventFromDB = async (id: string) => {






    let result = await pool.query(`
    SELECT * FROM events WHERE id=$1
    `, [id])

    if (result.rowCount === 0) {
                      throw new AppError(404, "Event not found")
       
    }

    const organizer = await pool.query(`
        SELECT * FROM users WHERE id=$1
        `, [result.rows[0].organizer_id])

    if (organizer.rowCount === 0) {
                      throw new AppError(404, "Organizer not found")

    }
    result.rows[0].organizer = {
        id: organizer.rows[0].id,
        name: organizer.rows[0].name,
        email: organizer.rows[0].email
    }
    return result.rows[0]
}




const updateEventFromDB = async (eventId: string, payLoad: any, userId: string) => {

    const { title, description, category, date, location, total_seats, price } = payLoad


    const event = await pool.query(`
        SELECT * FROM events WHERE id=$1
        `, [eventId])

    if (event.rowCount === 0) {
          throw new AppError(404, "Event not found")

    }
    if (event.rows[0].organizer_id !== userId) {
           throw new AppError(403, "Not the owner")
       

    }
    const sold=(Number(event.rows[0].total_seats)- Number(event.rows[0].available_seats))
    if (total_seats < sold) {
           throw new AppError(400, "total_seats below tickets sold")
       

    }


    let availableSeats = null;

    // if (total_seats !== undefined) {
    //     const soldRes = await pool.query(
    //         `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
    //    FROM bookings
    //    WHERE event_id = $1 AND status = 'confirmed'`,
    //         [eventId]
    //     );

    //     availableSeats = total_seats - soldRes.rows[0].sold;

    //     if (availableSeats < 0) {
    //         throw Object.assign(new Error("total_seats cannot be lower than tickets already sold"), { statusCode: 400 });
    //     }
    // }


    const result = await pool.query(`
        UPDATE events
        SET
         title= COALESCE($1,title),
         description= COALESCE($2,description),
         category= COALESCE($3,category),
         date= COALESCE($4,date),
         location= COALESCE($5,location),
         total_seats= COALESCE($6,total_seats),
         price = COALESCE($7,price),
         available_seats=COALESCE($8,available_seats),
         updated_at=NOW()
         WHERE id=$9 RETURNING *
        `, [title, description, category, date, location, total_seats, price, availableSeats, eventId])

    return result.rows[0]

}


const deleteEventFromDB = async (eventId: string,userId:string) => {



    
    const event= await pool.query(`
        SELECT * FROM events WHERE id=$1
        `,[eventId])
    
    if(event.rowCount===0){
         throw new AppError(404, "Event not found")
    }
    if(event.rows[0].organizer_id!==userId){
          throw new AppError(403, "Not the owner")
        
    }



   const bookings = await pool.query(`
        SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
        `, [eventId])

    if (bookings.rowCount !== 0) {
        throw new AppError(400, "Event has confirmed bookings")
    }


     await pool.query(`
    DELETE FROM events WHERE id=$1 
    `, [eventId])

 
}

export const eventService = {
    createEventIntoDB,
    getEventsFromDB,
    getSingelEventFromDB,
    deleteEventFromDB,
    updateEventFromDB
} 
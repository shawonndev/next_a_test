
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/modules/auth/auth.service.ts
import jwt from "jsonwebtoken";

// src/config/db.ts
import { Pool } from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  PORT: process.env.PORT,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d"
};
var env_default = config;

// src/config/db.ts
var pool = new Pool({
  connectionString: env_default.DATABASE_URL
});
var initDB = async () => {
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
        `);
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
        `);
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
    )`);
  } catch (err) {
    console.log(err);
  }
};
var db_default = pool;

// src/modules/auth/auth.service.ts
import bcrypt from "bcrypt";

// src/utils/AppError.ts
var AppError = class extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
  statusCode;
  errors;
};
var AppError_default = AppError;

// src/modules/auth/auth.service.ts
var signupUserIntoDB = async ({ name, email, password, role }) => {
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await db_default.query(`
        INSERT INTO  users(name,email,password,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at
        `, [name, email, hashPassword, role]);
  return result.rows[0];
};
var loginUserIntoDB = async ({ email, password }) => {
  const user = await db_default.query(`
        SELECT * FROM users WHERE email=$1
        `, [email]);
  if (user.rowCount === 0) {
    throw new AppError_default(401, "invalid email or password");
  }
  const matchPass = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPass) {
    throw new AppError_default(401, "invalid email or password");
  }
  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role
  };
  const token = jwt.sign(jwtPayload, env_default.JWT_SECRET, {
    expiresIn: env_default.JWT_EXPIRES_IN
  });
  return { token, user: {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  } };
};
var authService = {
  signupUserIntoDB,
  loginUserIntoDB
};

// src/utils/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data
  });
};
var sendResponse_default = sendResponse;

// src/modules/auth/auth.controller.ts
var signupUser = async (req, res, next) => {
  try {
    const result = await authService.signupUserIntoDB(req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var loginUser = async (req, res, next) => {
  try {
    const result = await authService.loginUserIntoDB(req.body);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var authController = {
  signupUser,
  loginUser
};

// src/modules/auth/auth.validation.ts
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var signupValidation = (req, res, next) => {
  try {
    const { name, email, password, role = "attendee" } = req.body ?? {};
    const errors = [];
    if (typeof name !== "string" || !name.trim()) {
      errors.push({ field: "name", message: "Name is required" });
    }
    if (typeof email !== "string" || !emailRegex.test(email.trim())) {
      errors.push({ field: "email", message: "A valid email is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
      errors.push({
        field: "password",
        message: "Password is required"
      });
    }
    if (role !== "attendee" && role !== "organizer") {
      errors.push({ field: "role", message: "Role must be attendee or organizer" });
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    req.body = { name: name.trim(), email: email.trim(), password, role };
    next();
  } catch (error) {
    next(error);
  }
};
var loginValidation = (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const errors = [];
    if (typeof email !== "string" || !emailRegex.test(email.trim())) {
      errors.push({ field: "email", message: "A valid email is required" });
    }
    if (typeof password !== "string" || !password.trim()) {
      errors.push({
        field: "password",
        message: "Password is required"
      });
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    req.body = { email: email.trim(), password };
    next();
  } catch (err) {
    next(err);
  }
};
var authValidation = {
  signupValidation,
  loginValidation
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post(
  "/signup",
  authValidation.signupValidation,
  authController.signupUser
);
router.post(
  "/login",
  authValidation.loginValidation,
  authController.loginUser
);
var authRoute = router;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.service.ts
var createEventIntoDB = async (id, payLoad) => {
  const { title, description, category, date, location, total_seats, price } = payLoad;
  const result = await db_default.query(`
        INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `, [title, description, category, date, location, total_seats, total_seats, price, id]);
  return result.rows[0];
};
var getEventsFromDB = async (search) => {
  let sql = `
        SELECT * FROM events  ORDER BY created_at DESC
        `;
  let params = [];
  if (search !== "") {
    sql = `
        SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
        `;
    params = [`%${search}%`];
  }
  let result = await db_default.query(sql, params);
  return result.rows;
};
var getSingelEventFromDB = async (id) => {
  let result = await db_default.query(`
    SELECT * FROM events WHERE id=$1
    `, [id]);
  if (result.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  const organizer = await db_default.query(`
        SELECT * FROM users WHERE id=$1
        `, [result.rows[0].organizer_id]);
  if (organizer.rowCount === 0) {
    throw new AppError_default(404, "Organizer not found");
  }
  result.rows[0].organizer = {
    id: organizer.rows[0].id,
    name: organizer.rows[0].name,
    email: organizer.rows[0].email
  };
  return result.rows[0];
};
var updateEventFromDB = async (eventId, payLoad, userId) => {
  const { title, description, category, date, location, total_seats, price } = payLoad;
  const event = await db_default.query(`
        SELECT * FROM events WHERE id=$1
        `, [eventId]);
  if (event.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (event.rows[0].organizer_id !== userId) {
    throw new AppError_default(403, "Not the owner");
  }
  const bookings = await db_default.query(`
        SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
        `, [eventId]);
  let sold = 0;
  for (const booking of bookings.rows) {
    sold = sold + Number(booking.tickets_booked);
  }
  if (total_seats !== void 0 && total_seats < sold) {
    throw new AppError_default(400, "Bad Request,total_seats below tickets sold");
  }
  let availableSeats = null;
  if (total_seats !== void 0) {
    availableSeats = total_seats - sold;
  }
  const result = await db_default.query(`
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
        `, [title, description, category, date, location, total_seats, price, availableSeats, eventId]);
  return result.rows[0];
};
var deleteEventFromDB = async (eventId, userId) => {
  const event = await db_default.query(`
        SELECT * FROM events WHERE id=$1
        `, [eventId]);
  if (event.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (event.rows[0].organizer_id !== userId) {
    throw new AppError_default(403, "Not the owner");
  }
  const bookings = await db_default.query(`
        SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
        `, [eventId]);
  if (bookings.rowCount !== 0) {
    throw new AppError_default(400, "Bad Request,event has confirmed bookings");
  }
  await db_default.query(`
    DELETE FROM events WHERE id=$1 
    `, [eventId]);
};
var eventService = {
  createEventIntoDB,
  getEventsFromDB,
  getSingelEventFromDB,
  deleteEventFromDB,
  updateEventFromDB
};

// src/modules/event/event.controller.ts
import "vm";
var createEvent = async (req, res, next) => {
  try {
    const result = await eventService.createEventIntoDB(req.user?.id, req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getEvents = async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const result = await eventService.getEventsFromDB(search.trim());
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getSingelEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    const result = await eventService.getSingelEventFromDB(eventId.trim());
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var updateEvent = async (req, res, next) => {
  try {
    const result = await eventService.updateEventFromDB(req.params.id, req.body, req.user?.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var deleteEvent = async (req, res, next) => {
  try {
    await eventService.deleteEventFromDB(req.params.id, req.user?.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
var eventController = {
  createEvent,
  getEvents,
  getSingelEvent,
  updateEvent,
  deleteEvent
};

// src/middleware/auth.middleware.ts
import jwt2 from "jsonwebtoken";
import "os";
var verifyToken = async (req, res, next) => {
  try {
    if (!req.headers?.authorization) {
      throw new AppError_default(401, "missing/invalid token");
    }
    const jwtToken = req.headers.authorization.trim().split(" ").at(-1);
    const decode = jwt2.verify(jwtToken, env_default.JWT_SECRET);
    const user = await db_default.query(`
        SELECT * FROM users WHERE id=$1
        `, [decode.id]);
    if (user.rowCount === 0) {
      throw new AppError_default(404, "User doesn't exists");
    }
    req.user = decode;
    next();
  } catch (error) {
    next(error);
  }
};
var verifyRole = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!roles.includes(req.user?.role)) {
        throw new AppError_default(403, "Caller is not an organizer");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};
var authMiddleware = {
  verifyToken,
  verifyRole
};

// src/modules/event/event.validation.ts
var createEventValidation = (req, res, next) => {
  try {
    const { title, description, category, location, total_seats, price, date } = req.body ?? {};
    const errors = [];
    if (typeof title !== "string" || !title.trim()) {
      errors.push({ field: "title", message: "Title is required" });
    }
    if (typeof description !== "string" || !description.trim()) {
      errors.push({ field: "description", message: "Description is required" });
    }
    if (typeof category !== "string" || !category.trim()) {
      errors.push({ field: "category", message: "Category is required" });
    }
    if (typeof location !== "string" || !location.trim()) {
      errors.push({ field: "location", message: "Location is required" });
    }
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(date) || Number.isNaN(Date.parse(date))) {
      errors.push({ field: "date", message: "A valid date is required" });
    }
    if (!Number.isInteger(total_seats) || total_seats <= 0) {
      errors.push({ field: "total_seats", message: "Must be a whole number, greater than 0" });
    }
    if (!Number.isFinite(price) || price < 0 || Math.round(price * 100) / 100 !== price) {
      errors.push({ field: "price", message: "Must be a number, must be 0 or greater, decimal with 2 places" });
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    req.body = { title, description, category, location, total_seats, price, date };
    next();
  } catch (error) {
    next(error);
  }
};
var eventIdValidation = (req, res, next) => {
  try {
    const idString = String(req.params.id);
    const id = idString.trim();
    if (!/^\d+$/.test(id) || Number(id) < 1) {
      throw new AppError_default(400, "Validation Error", [
        { field: "id", message: "Invalid id" }
      ]);
    }
    next();
  } catch (err) {
    next(err);
  }
};
var updateEventValidation = (req, res, next) => {
  try {
    const { title, description, category, location, date, total_seats, price } = req.body ?? {};
    const errors = [];
    if ([title, description, category, date, location, total_seats, price].every((v) => v === void 0)) {
      throw new AppError_default(400, "Validation Error", [{ field: "body", message: "At least one field is required" }]);
    }
    if (title !== void 0) {
      if (typeof title !== "string" || !title.trim()) {
        errors.push({ field: "title", message: "Title is required" });
      }
    }
    if (description !== void 0) {
      if (typeof description !== "string" || !description.trim()) {
        errors.push({ field: "description", message: "Description is required" });
      }
    }
    if (category !== void 0) {
      if (typeof category !== "string" || !category.trim()) {
        errors.push({ field: "category", message: "Category is required" });
      }
    }
    if (location !== void 0) {
      if (typeof location !== "string" || !location.trim()) {
        errors.push({ field: "location", message: "Location is required" });
      }
    }
    if (date !== void 0) {
      if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(date) || Number.isNaN(Date.parse(date))) {
        errors.push({ field: "date", message: "A valid date is required" });
      }
    }
    if (total_seats !== void 0) {
      if (!Number.isInteger(total_seats) || total_seats <= 0) {
        errors.push({ field: "total_seats", message: "Must be a whole number greater than 0" });
      }
    }
    if (price !== void 0) {
      if (!Number.isFinite(price) || price < 0 || Math.round(price * 100) / 100 !== price) {
        errors.push({ field: "price", message: "Must be a number, must be 0 or greater, decimal with 2 places" });
      }
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    next();
  } catch (err) {
    next(err);
  }
};
var eventValidation = {
  createEventValidation,
  eventIdValidation,
  updateEventValidation
};

// src/modules/event/event.route.ts
var router2 = Router2();
router2.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRole("organizer"),
  eventValidation.createEventValidation,
  eventController.createEvent
);
router2.get("/", eventController.getEvents);
router2.get(
  "/:id",
  eventValidation.eventIdValidation,
  eventController.getSingelEvent
);
router2.patch(
  "/:id",
  authMiddleware.verifyToken,
  eventValidation.eventIdValidation,
  eventValidation.updateEventValidation,
  eventController.updateEvent
);
router2.delete(
  "/:id",
  authMiddleware.verifyToken,
  eventValidation.eventIdValidation,
  eventController.deleteEvent
);
var eventRoute = router2;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.service.ts
var createBookingIntoDB = async (userId, payLoad) => {
  const { event_id, tickets_booked } = payLoad;
  const event = await db_default.query(`
        SELECT * FROM events WHERE id=$1
        `, [event_id]);
  if (event.rowCount === 0) {
    throw new AppError_default(404, "Event not found");
  }
  if (event.rows[0].organizer_id === userId) {
    throw new AppError_default(403, "organizers cannot book their own events");
  }
  if (new Date(event.rows[0].date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default(400, "Bad Request,event already passed");
  }
  if (event.rows[0].available_seats < 1) {
    throw new AppError_default(400, "Bad Request,Sold Out ");
  }
  if (tickets_booked > event.rows[0].available_seats) {
    throw new AppError_default(400, "Bad Request,Insufficient seats");
  }
  const result = await db_default.query(`
        INSERT INTO bookings(event_id,attendee_id,tickets_booked,total_price,status)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
        `, [event_id, userId, tickets_booked, tickets_booked * event.rows[0].price, "confirmed"]);
  await db_default.query(`
        UPDATE events
        SET
        available_seats=COALESCE($1,available_seats),
        updated_at=NOW()
        WHERE id=$2
        `, [Number(event.rows[0].available_seats) - tickets_booked, event_id]);
  return result.rows[0];
};
var getBookingsFromDB = async (userId) => {
  const bookings = await db_default.query(`
        SELECT * FROM bookings WHERE attendee_id=$1 ORDER BY created_at DESC
        `, [userId]);
  if (bookings.rowCount === 0) {
    return [];
  }
  const result = await Promise.all(
    bookings.rows.map(async (booking) => {
      const event = await db_default.query(`
            SELECT * FROM events WHERE id=$1
            `, [booking.event_id]);
      const { id, title, date, location } = event.rows[0];
      delete booking.event_id;
      delete booking.attendee_id;
      delete booking.updated_at;
      return {
        id: booking.id,
        event: { id, title, date, location },
        ...booking
      };
    })
  );
  return await result;
};
var cancelBookingFromDB = async (userId, bookingId) => {
  const booking = await db_default.query(`
        SELECT * FROM bookings WHERE id=$1
        `, [bookingId]);
  if (booking.rowCount === 0) {
    throw new AppError_default(404, "Booking not found");
  }
  if (booking.rows[0].attendee_id !== userId) {
    throw new AppError_default(403, "Booking belongs to another user");
  }
  if (booking.rows[0].status === "cancelled") {
    throw new AppError_default(409, "Booking Already Canceled");
  }
  const event = await db_default.query(`
        SELECT date FROM events WHERE id=$1
        `, [booking.rows[0].event_id]);
  if (new Date(event.rows[0].date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default(400, "Event already passed");
  }
  const result = await db_default.query(`
        UPDATE bookings
        SET
        status='cancelled',
        updated_at=NOW()
        WHERE id=$1 RETURNING *
        `, [bookingId]);
  await db_default.query(`
        UPDATE events
        SET
        available_seats=available_seats+$1,
        updated_at=NOW()
        WHERE id=$2
        `, [booking.rows[0].tickets_booked, booking.rows[0].event_id]);
  return result.rows[0];
};
var bookingService = {
  createBookingIntoDB,
  getBookingsFromDB,
  cancelBookingFromDB
};

// src/modules/booking/booking.controller.ts
var createBooking = async (req, res, next) => {
  try {
    const result = await bookingService.createBookingIntoDB(req.user?.id, req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getBookings = async (req, res, next) => {
  try {
    const result = await bookingService.getBookingsFromDB(req.user?.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var cancelBooking = async (req, res, next) => {
  try {
    const result = await bookingService.cancelBookingFromDB(req.user?.id, req.params.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var bookingController = {
  createBooking,
  getBookings,
  cancelBooking
};

// src/modules/booking/booking.validation.ts
var createBookingValidation = (req, res, next) => {
  try {
    const { event_id, tickets_booked } = req.body ?? {};
    const errors = [];
    if (!Number.isInteger(event_id) || event_id < 1) {
      errors.push({ field: "event_id", message: "A valid event_id is required" });
    }
    if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
      errors.push({ field: "tickets_booked", message: "A valid number is required and Must be at least 1" });
    }
    if (errors.length > 0) {
      throw new AppError_default(400, "Validation Error", errors);
    }
    next();
  } catch (err) {
    next(err);
  }
};
var deleteBookingValidation = (req, res, next) => {
  try {
    const id = String(req.params.id);
    if (!/^\d+$/.test(id) || Number(id) < 1) {
      throw new AppError_default(400, "Validation Error", [
        { field: "id", message: "Invalid id" }
      ]);
    }
    next();
  } catch (err) {
    next(err);
  }
};
var bookingValidation = {
  createBookingValidation,
  deleteBookingValidation
};

// src/modules/booking/booking.route.ts
var router3 = Router3();
router3.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRole("attendee", "organizer"),
  bookingValidation.createBookingValidation,
  bookingController.createBooking
);
router3.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getBookings
);
router3.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingValidation.deleteBookingValidation,
  bookingController.cancelBooking
);
var bookingRoute = router3;

// src/app.ts
import cookieParser from "cookie-parser";

// src/middleware/error.middleware.ts
import jwt3 from "jsonwebtoken";
var globalErrorHandler = async (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const errMessage = statusCode === 500 ? "Internal Server Error" : err.message || "Something went wrong";
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "email already registered"
    });
  }
  if (err instanceof jwt3.JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
  res.status(statusCode).json({
    success: false,
    message: errMessage,
    errors: err?.errors
  });
};
var error_middleware_default = globalErrorHandler;

// src/app.ts
var app2 = express();
app2.use(express.json());
app2.use(cookieParser());
app2.use("/api/v1/auth", authRoute);
app2.use("/api/v1/events", eventRoute);
app2.use("/api/v1/bookings", bookingRoute);
app2.get("/", (req, res) => {
  sendResponse_default(res, {
    statusCode: 200,
    success: true,
    message: "This is root"
  });
});
app2.use(error_middleware_default);
var app_default = app2;

// src/server.ts
var main = async () => {
  initDB();
  app_default.listen(env_default.PORT, () => {
    console.log(`Server started at port ${env_default.PORT}`);
  });
};
main();
//# sourceMappingURL=server.js.map
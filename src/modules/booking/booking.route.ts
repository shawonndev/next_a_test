import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingValidation } from "./booking.validation";

const router=Router()

router.post("/",
    bookingValidation.createBookingValidation,
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingController.createBooking)


router.get("/",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingController.getBookings)

router.patch("/:id/cancel",
    bookingValidation.deleteBookingValidation,
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingController.cancelBooking)


export const bookingRoute=router
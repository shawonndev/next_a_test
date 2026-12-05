import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingValidation } from "./booking.validation";

const router=Router()

router.post("/",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingValidation.createBookingValidation,
    bookingController.createBooking)


router.get("/",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingController.getBookings)

router.patch("/:id/cancel",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole('attendee','organizer'),
    bookingValidation.deleteBookingValidation,
    bookingController.cancelBooking)


export const bookingRoute=router
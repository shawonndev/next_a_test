import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response,next:NextFunction) => {

    try {

        const result= await bookingService.createBookingIntoDB(req.user?.id as string,req.body)

        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data:result
        })
    } catch (error: any) {
         next(error)
    }

}
const getBookings = async (req: Request, res: Response) => {

    try {

        const result= await bookingService.getBookingsFromDB(req.user?.id)
        res.status(201).json({
            success: true,
            message: "Bookings retrived successful",
            data:result
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error",
            error: error
        })
    }

}
const cancelBooking = async (req: Request, res: Response,next:NextFunction) => {

    try {

        const result= await bookingService.cancelBookingFromDB(req.user?.id,req.params.id)

        res.status(201).json({
            success: true,
            message: "Booking Cancelled successful",
            data:result
        })
    } catch (error: any) {
        next(error)
    }

}

export const bookingController = {
    createBooking,
    getBookings,
    cancelBooking

}
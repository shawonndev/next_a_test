import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const result = await bookingService.createBookingIntoDB(req.user?.id as string, req.body)




        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result
        })
    } catch (error: any) {
        next(error)
    }

}
const getBookings = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const result = await bookingService.getBookingsFromDB(req.user?.id)


        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        })
    } catch (error) {

        next(error)

    }
}
const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const result = await bookingService.cancelBookingFromDB(req.user?.id, req.params.id)



        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result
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
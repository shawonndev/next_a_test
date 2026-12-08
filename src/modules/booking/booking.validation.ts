import type { NextFunction, Request, Response } from "express";
import AppError from "../../utils/AppError";

const createBookingValidation = (req: Request, res: Response, next: NextFunction) => {

    try {
        const { event_id, tickets_booked } = req.body ?? {};
        const errors: { field: string; message: string }[] = [];

        if (!Number.isInteger(event_id) || event_id < 1) { 
            errors.push({ field: "event_id", message: "A valid event_id is required" });
        }

        if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
            errors.push({ field: "tickets_booked", message: "A valid number is required and Must be at least 1" });
        } 

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }
        next()
    } catch (err) {
        next(err)
    }

}


const deleteBookingValidation = (req: Request, res: Response, next: NextFunction) => {

    try {

        const id = String(req.params.id);

        if (!/^\d+$/.test(id) || Number(id) < 1) {
            throw new AppError(400, "Validation Error", [
                { field: "id", message: "Invalid id" },
            ])
        }
        next()
    } catch (err) {
        next(err)
    }
}
export const bookingValidation = {
    createBookingValidation,
    deleteBookingValidation
}
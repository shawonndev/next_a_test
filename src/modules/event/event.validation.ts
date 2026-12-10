import type { NextFunction, Request, Response } from "express";
import AppError from "../../utils/AppError";



const createEventValidation = (req: Request, res: Response, next: NextFunction) => {

    try {

        const { title, description, category, location, total_seats, price, date } = req.body ?? {};
        const errors: { field: string; message: string }[] = [];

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
        if (
            typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}/.test(date) ||
            Number.isNaN(Date.parse(date))
        ) {
            errors.push({ field: "date", message: "A valid date is required" });
        }

        if (!Number.isInteger(total_seats) || total_seats <= 0) {
            errors.push({ field: "total_seats", message: "Must be a whole number, greater than 0" });
        } 

        if (!Number.isFinite(price) || price < 0 || Math.round(price * 100) / 100 !== price) {
            errors.push({ field: "price", message: "Must be a number, must be 0 or greater, decimal with 2 places" });
        }

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }

        req.body = { title, description, category, location, total_seats, price, date };



        next()
    } catch (error) {
        next(error)
    }
}


const eventIdValidation = (req: Request, res: Response, next: NextFunction) => {

    try {

        const idString = String(req.params.id);
        const id= idString.trim()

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


const updateEventValidation = (req: Request, res: Response, next: NextFunction) => {

    try {

        const { title, description, category, location, date, total_seats, price } = req.body ?? {};
        const errors: { field: string; message: string }[] = [];

        if ([title, description, category, date, location, total_seats, price].every((v) => v === undefined)) {
            throw new AppError(400, "Validation Error", [{ field: "body", message: "At least one field is required" }]);
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                errors.push({ field: "title", message: "Title is required" });
            }
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                errors.push({ field: "description", message: "Description is required" });
            }
        }

        if (category !== undefined) {
            if (typeof category !== "string" || !category.trim()) {
                errors.push({ field: "category", message: "Category is required" });
            }
        }

        if (location !== undefined) {
            if (typeof location !== "string" || !location.trim()) {
                errors.push({ field: "location", message: "Location is required" });
            }
        }

        if (date !== undefined) {
            if (
                typeof date !== "string" ||
                 !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(date) ||
                Number.isNaN(Date.parse(date))
            ) {
                errors.push({ field: "date", message: "A valid date is required" });
            }
        }

        if (total_seats !== undefined) {
            if (!Number.isInteger(total_seats) || total_seats <= 0) {
                errors.push({ field: "total_seats", message: "Must be a whole number greater than 0" });
            }
        }

        if (price !== undefined) {
            if (!Number.isFinite(price) || price < 0 || Math.round(price * 100) / 100 !== price) {
                errors.push({ field: "price", message: "Must be a number, must be 0 or greater, decimal with 2 places" });
            }
        }


        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }
        next()
    } catch (err) {
        next(err)
    }

}


 

export const eventValidation = {
    createEventValidation,
    eventIdValidation,
    updateEventValidation 
}
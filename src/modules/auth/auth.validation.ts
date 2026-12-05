import type { NextFunction, Request, Response } from "express";
import AppError from "../../utils/AppError";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signupValidation = (req: Request, res: Response, next: NextFunction) => {

    try {

        const { name, email, password, role = "attendee" } = req.body ?? {};
        const errors: { field: string; message: string }[] = [];

        if (typeof name !== "string" || !name.trim()) {
            errors.push({ field: "name", message: "Name is required" });
        }

        if (typeof email !== "string" || !emailRegex.test(email.trim())) {
            errors.push({ field: "email", message: "A valid email is required" });
        }

        if (typeof password !== "string" || !password.trim()) {
            errors.push({
                field: "password",
                message: "Password is required",
            });
        }

        if (role !== "attendee" && role !== "organizer") {
            errors.push({ field: "role", message: "Role must be attendee or organizer" });
        }

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }

        req.body = { name: name.trim(), email: email.trim(), password, role };


        next()
    } catch (error: any) {
        next(error)
    }
}



const loginValidation = (req: Request, res: Response, next: NextFunction) => {

    try{

        const {email, password} = req.body ?? {};
        const errors: { field: string; message: string }[] = [];

 
        if (typeof email !== "string" || !emailRegex.test(email.trim())) {
            errors.push({ field: "email", message: "A valid email is required" });
        }

        if (typeof password !== "string" || !password.trim()) {
            errors.push({
                field: "password",
                message: "Password is required",
            });
        }

 

        if (errors.length > 0) {
            throw new AppError(400, "Validation Error", errors);
        }

        req.body = { email: email.trim(), password  };

        next()

    }catch(err){
        next(err)
    }

}




export const authValidation = {
    signupValidation,
    loginValidation,
}
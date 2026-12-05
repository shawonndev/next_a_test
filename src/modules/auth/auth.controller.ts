import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {

    try {

        const result = await authService.signupUserIntoDB(req.body)

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result
        })
    } catch (error: any) {

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'email already registered',
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error",
            error: error
        })
    }

}
const loginUser = async (req: Request, res: Response,next:NextFunction) => {

    try {

        const result = await authService.loginUserIntoDB(req.body)

        res.cookie("jwtToken", result.token)
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        })
    } catch (error: any) {
       
         
        next(error)

        // return res.status(error.status || 500).json({
        //     success: false,
        //     message: error.message || "Internal Server Error",
        //     error: error
        // })
    }

}

export const authController = {
    signupUser,
    loginUser
}
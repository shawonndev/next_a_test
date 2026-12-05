import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import pool from "../config/db";
import { userInfo } from "node:os";
import AppError from "../utils/AppError";


const verifyToken = async (req: Request, res: Response, next: NextFunction) => {

    try {





        if (!req.headers?.authorization) {
            throw new AppError(401,"missing/invalid token")
        }


        const jwtToken = req.headers.authorization.trim().split(" ").at(-1)




        const decode = jwt.verify(jwtToken as string, config.JWT_SECRET) as JwtPayload

        const user = await pool.query(`
        SELECT * FROM users WHERE id=$1
        `, [decode.id])

        if (user.rowCount === 0) {
            throw new AppError(400,"User doesn't exists")
        }




        req.userRole = user.rows[0].role
        req.user = decode




        next()

    } catch (error) {
        next(error)
    }

}

const verifyRole = (...roles: string[]) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        try {

            if (!roles.includes(req.userRole as string)) {
                return res.status(403).json({
                    success: false,
                    message: "caller is not an organizer"
                })
            }


            next()

        } catch (error) {
            next(error)
        }
    }

}

export const authMiddleware = {
    verifyToken,
    verifyRole

}
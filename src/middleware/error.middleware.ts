import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";


const globalErrorHandler:ErrorRequestHandler=async(err,req,res,next)=>{

const statusCode = err.statusCode || 500;
const errMessage =
  statusCode === 500 ? "Internal Server Error" : err.message || "Something went wrong";

    res.status(statusCode).json({
        success:false,
        message:errMessage,
        errors: err?.errors
    })

}


export default globalErrorHandler
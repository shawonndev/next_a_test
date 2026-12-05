import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";


const globalErrorHandler: ErrorRequestHandler = async (err, req, res, next) => {

  const statusCode = err.statusCode || 500;
  const errMessage =
    statusCode === 500 ? "Internal Server Error" : err.message || "Something went wrong";



  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'email already registered',
    });
  }

  if (err instanceof jwt.JsonWebTokenError) {

    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }

  res.status(statusCode).json({
    success: false,
    message: errMessage,
    errors: err?.errors
  })

}


export default globalErrorHandler
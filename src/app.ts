import express, { type Application, type Request, type Response } from "express"
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import cookieParser from "cookie-parser";
import globalErrorHandler from "./middleware/error.middleware";
import sendResponse from "./utils/sendResponse";

const app:Application=express()


app.use(express.json())
app.use(cookieParser())

app.use("/api/v1/auth",authRoute)

app.use("/api/v1/events",eventRoute)

app.use("/api/v1/bookings",bookingRoute)

app.get("/",(req:Request,res:Response)=>{
 
    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"This is root",
    })
})


app.use(globalErrorHandler)


export default app
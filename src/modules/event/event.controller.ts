import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { runInNewContext } from "node:vm";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const result = await eventService.createEventIntoDB(req.user?.id as string, req.body)

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }


}

const getEvents = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const search = (req.query.search as string) || "";
        const result = await eventService.getEventsFromDB(search.trim())

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }
}
const getSingelEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const eventId=req.params.id as string        
        const result = await eventService.getSingelEventFromDB(eventId.trim())

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }
}
const updateEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const result = await eventService.updateEventFromDB(req.params.id as string, req.body, req.user?.id as string)

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }
}
const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {
        await eventService.deleteEventFromDB(req.params.id as string, req.user?.id as string)

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        })
    } catch (error) {
        next(error)
    }
}


export const eventController = {
    createEvent,
    getEvents,
    getSingelEvent,
    updateEvent,
    deleteEvent

}
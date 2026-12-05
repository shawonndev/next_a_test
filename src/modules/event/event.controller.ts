import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { runInNewContext } from "node:vm";

const createEvent=async(req:Request,res:Response,next:NextFunction)=>{

    try{

        const result= await eventService.createEventIntoDB(req.user?.id as string,req.body)


            res.status(201).json({
            success:true,
            message:"Event created successfully",
            data:result
        })

    }catch(error){
        next(error)
    }


}

const getEvents=async(req:Request,res:Response)=>{

    try{
         

        const result=await eventService.getEventsFromDB(req.query.search as string)

    res.status(200).json({
            success:true,
            message:"Events retrieved successfully",
            data:result
        })

    }catch(error:any){
        res.status(500).json({
            success:false,
            message:error.message || "Internal Server Error",
            error:error
        })
    }

}
const getSingelEvent=async(req:Request,res:Response,next:NextFunction)=>{
   try{

    const {id}=req.params
 
    const result = await eventService.getSingelEventFromDB(id as string)

    res.status(200).json({
            success:true,
            message:"Event retrieved successfully",
            data:result
        })
 
    }catch(error){
         next(error)
    }

}
const updateEvent=async(req:Request,res:Response,next:NextFunction)=>{
   try{


    const result= await eventService.updateEventFromDB(req.params.id as string,req.body,req.user?.id as string)

    res.status(200).json({
            success:true,
            message:"Event updated successfully",
            data:result
        })

    }catch(error:any){
      next(error)
    }

}
const deleteEvent=async(req:Request,res:Response)=>{

   try{

    await eventService.deleteEventFromDB(req.params.id as string,req.user?.id as string)
    res.status(200).json({
            success:true,
            message:"Event deleted successfully" 
        })

    }catch(error:any){
        res.status(500).json({
            success:false,
            message:error.message || "Internal Server Error",
            error:error
        })
    }
}


export const eventController={
    createEvent,
    getEvents,
    getSingelEvent,
    updateEvent,
    deleteEvent

}
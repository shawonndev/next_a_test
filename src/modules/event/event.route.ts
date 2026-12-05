import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { eventValidation } from "./event.validation";

const router=Router()

router.post("/",
    eventValidation.createEventValidation,
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventController.createEvent)

router.get("/",eventController.getEvents)

router.get("/:id",
    eventValidation.eventIdValidation,
    eventController.getSingelEvent)

router.put("/:id",
    eventValidation.updateEventValidation,
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventController.updateEvent)

router.delete("/:id",
    eventValidation.eventIdValidation,
    eventValidation.deleteEventValidation,
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventController.deleteEvent)

export const eventRoute=router
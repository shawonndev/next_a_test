import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { eventValidation } from "./event.validation";

const router=Router()

router.post("/",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventValidation.createEventValidation,
    eventController.createEvent)

router.get("/",eventController.getEvents)

router.get("/:id",
    eventValidation.eventIdValidation,
    eventController.getSingelEvent)

router.patch("/:id",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventValidation.eventIdValidation,
    eventValidation.updateEventValidation,
    eventController.updateEvent)

router.delete("/:id",
    authMiddleware.verifyToken,
    authMiddleware.verifyRole("organizer"),
    eventValidation.eventIdValidation,
    eventController.deleteEvent)

export const eventRoute=router
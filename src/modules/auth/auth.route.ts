import { Router } from "express";
import app from "../../app";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";

const router=Router()

router.post("/signup",
    authValidation.signupValidation,
    authController.signupUser
)

router.post("/login",
    authValidation.loginValidation,
    authController.loginUser
)


export const authRoute=router  
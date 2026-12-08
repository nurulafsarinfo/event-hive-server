import { Router } from "express";
import { user_controller } from "./user.controller";
import validate_request from "../../middleware/validate_request";
import { create_user_validation, login_user_validation } from "./user.validation";
import auth from "../../middleware/auth";


const router = Router();

router.post("/signup", validate_request(create_user_validation), user_controller.create_user);
router.post("/login", validate_request(login_user_validation), user_controller.login_user);

router.get("/user", auth("attendee"))

export const user_route = router;
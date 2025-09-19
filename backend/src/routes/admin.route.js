import { Router } from "express";
import {
  adminlogin,
  registerSpecialist,
} from "../controllers/admin.controller.js";

import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/login").post(adminlogin);
router.route("/register-specialist").post(verifyAdminJWT, registerSpecialist);


export default router;
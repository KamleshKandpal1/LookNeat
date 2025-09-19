import {
  changeSpecialistPassword,
  generateCodeForPasswordChange,
  getSpecialist,
  loginSpecialist,
  logoutSpecialist,
  registerSpecialist,
  sendSpecialistOtp,
  updateSpecialistProfile,
  verifyCodeForPasswordChange,
  verifySpecialistOtp,
} from "../controllers/specialist.controller.js";
import { Router } from "express";
import { verifySpecialistJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

router.route("/send-otp").post(sendSpecialistOtp);
router.route("/verify-otp").post(verifySpecialistOtp);
router.route("/register").post(registerSpecialist);
router.route("/login").post(loginSpecialist);
router.route("/get-profile").get(verifySpecialistJWT, getSpecialist);
router.route("/logout").get(verifySpecialistJWT, logoutSpecialist);
router
  .route("/update-profile")
  .post(verifySpecialistJWT, upload.single("photo"), updateSpecialistProfile);
router.route("/forgot-password/send-code").post(generateCodeForPasswordChange);
router.route("/forgot-password/verify-code").post(verifyCodeForPasswordChange);
router.route("/forgot-password/change").post(changeSpecialistPassword);
export default router;

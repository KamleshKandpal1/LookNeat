import { Router } from "express";
import {
  changePassword,
  getUser,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from "../controllers/user.controller.js";
import { verifyUserJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/get-profile").get(verifyUserJWT, getUser);
router.route("/logout").post(logoutUser);
router.route("/change-password").post(verifyUserJWT, changePassword);
router
  .route("/update-profile")
  .post(verifyUserJWT, upload.single("avatar"), updateProfile);

export default router;

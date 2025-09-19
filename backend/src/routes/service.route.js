import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
  createServices,
  deleteService,
  fetchAllService,
  fetchSingleServiceById,
  updateService,
} from "../controllers/service.controller.js";

const router = Router();

router
  .route("/create-services")
  .post(verifyAdminJWT, upload.single("image"), createServices);
router
  .route("/services/delete-service/:serviceId")
  .delete(verifyAdminJWT, deleteService);
router.route("/all-service").get(fetchAllService);
router.route("/single-service/:serviceId").get(fetchSingleServiceById);
export default router;

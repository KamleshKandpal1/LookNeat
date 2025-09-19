import { Router } from "express";
import { verifyAdminJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
  createCategory,
  deleteCategory,
  assignCategoryToServices,
  fetchAllCategory,
  fetchSingleCategroyById,
  updateCategory,
} from "../controllers/category.controller.js";

const router = Router();

router.route("/create-category").post(
  verifyAdminJWT,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  createCategory
);
router
  .route("/delete-category/:categoryId")
  .delete(verifyAdminJWT, deleteCategory);
router
  .route("/services/reassign-category")
  .patch(verifyAdminJWT, assignCategoryToServices);
router.route("/all-Category").get(fetchAllCategory);
router.route("/single-Category/:categoryId").get(fetchSingleCategroyById);
router.route("/update-Category/:categoryId").patch(
  verifyAdminJWT,
  upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  updateCategory
);

export default router;

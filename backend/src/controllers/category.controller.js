import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Category } from "../schema/category.schema.js";
import { Service } from "../schema/services.schema.js";
import { v2 as cloudinary } from "cloudinary";
import {
  extractPublicIdFromUrl,
  uploadCloudinary,
} from "../services/cloudinary.js";

const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const files = req.files;
  const iconFile = files?.icon?.[0];
  const videoFile = files?.video?.[0];

  if (!name || !description) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  let categoryIcon;
  if (iconFile) {
    try {
      const uploaded = await uploadCloudinary(iconFile.path, "category", name);
      categoryIcon = uploaded.secure_url;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Icon upload failed"));
      throw new ApiError(500, "Icon upload failed");
    }
  }
  console.log(categoryIcon.publicId);

  let categoryVideo;
  if (videoFile) {
    try {
      const uploaded = await uploadCloudinary(videoFile.path, "category", name);
      categoryVideo = uploaded.secure_url;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Video upload failed"));
      throw new ApiError(500, "Video upload failed");
    }
  }

  const categoryData = await Category.create({
    name,
    description,
    icon: categoryIcon,
    video: categoryVideo,
  });

  if (!categoryData) {
    throw new ApiError(
      500,
      "Something went wrong while creating Category Data"
    );
  }

  return res
    .status(201)
    .json(new ApiResponse(201, categoryData, "Category is registered"));
});

const fetchAllCategory = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).populate("service");

  if (!categories || categories.length === 0) {
    throw new ApiError(404, {}, "No Category Data Found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, categories, "Categories Data Found"));
});

const fetchSingleCategroyById = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  if (!categoryId) {
    throw new ApiError(404, {}, "Not a valid category Id");
  }
  const category = await Category.findById(categoryId).populate("service");

  if (!category) {
    throw new ApiError(404, {}, "No Category Data Found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, category, "Category Data Found"));
});

const deleteCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  if (!categoryId) {
    throw new ApiError(400, "Catgeory ID is required");
  }

  const deletedCategory = await Category.findByIdAndDelete(categoryId);
  if (!deletedCategory) {
    throw new ApiError(404, "Category not found");
  }

  await Service.updateMany(
    { category: categoryId },
    { $set: { available: false } }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Category deleted & related services marked inactive"
      )
    );
});

const assignCategoryToServices = asyncHandler(async (req, res) => {
  const { oldCategoryId, newCategoryId } = req.body;

  if (!oldCategoryId || !newCategoryId) {
    throw new ApiError(400, "Both old and new category IDs are required");
  }

  const newCategory = await Category.findById(newCategoryId);
  if (!newCategory) {
    throw new ApiError(404, "New Category not found");
  }

  const updated = await Service.updateMany(
    { category: oldCategoryId, available: false },
    { $set: { category: newCategoryId, available: true } }
  );
  return res
    .status(200)
    .json(
      new ApiResponse(200, updated, "Category reassigned to inactive services")
    );
});

const updateCategory = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;
  const { name, description } = req.body;

  const files = req.files;
  const iconFile = files?.icon?.[0];
  const videoFile = files?.video?.[0];

  if (!categoryId) {
    throw new ApiError(400, "Category ID is required");
  }

  if (!name || !description) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const updateData = { name, description };

  // ICON UPDATE
  if (iconFile) {
    // Delete old icon
    if (category.icon) {
      const publicId = extractPublicIdFromUrl(category.icon);
      if (publicId) await cloudinary.uploader.destroy(publicId);
    }

    const uploaded = await uploadCloudinary(iconFile.path, "category", name);
    updateData.icon = uploaded.secure_url;
  }

  // VIDEO UPDATE
  if (videoFile) {
    // Delete old video
    if (category.video) {
      const publicId = extractPublicIdFromUrl(category.video);
      if (publicId)
        await cloudinary.uploader.destroy(publicId, { resource_type: "video" });
    }

    const uploaded = await uploadCloudinary(videoFile.path, "category", name);
    updateData.video = uploaded.secure_url;
  }

  const updatedCategory = await Category.findByIdAndUpdate(
    categoryId,
    updateData,
    { new: true }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedCategory, "Category updated successfully")
    );
});

export {
  createCategory,
  deleteCategory,
  assignCategoryToServices,
  fetchAllCategory,
  fetchSingleCategroyById,
  updateCategory,
};

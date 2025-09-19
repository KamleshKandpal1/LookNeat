import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { Category } from "../schema/category.schema.js";
import { Service } from "../schema/services.schema.js";
import { uploadCloudinary } from "../services/cloudinary.js";

const createServices = asyncHandler(async (req, res) => {
  let {
    name,
    description,
    price,
    duration,
    available,
    isFeatured,
    categoryId,
  } = req.body;
  const image = req.file;

  // Convert to correct types
  price = Number(price);
  duration = Number(duration);
  available = available === "true" || available === true;
  isFeatured = isFeatured === "true" || isFeatured === true;

  if (!name || !description || isNaN(price) || isNaN(duration) || !categoryId) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  let serviceImage;
  if (image) {
    try {
      const uploaded = await uploadCloudinary(image.path, "services", name);
      serviceImage = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image upload failed"));
      throw new ApiError(500, "Image upload failed");
    }
  }

  const serviceData = await Service.create({
    name,
    description,
    price,
    duration,
    available,
    isFeatured,
    image: serviceImage?.secure_url,
    category: category,
  });

  if (!serviceData) {
    throw new ApiError(500, "Something went wrong while creating Service Data");
  }

  await Category.findByIdAndUpdate(
    categoryId,
    { $push: { service: serviceData._id } },
    { new: true }
  );
  return res
    .status(201)
    .json(new ApiResponse(201, serviceData, "Service is registered"));
});

const fetchAllService = asyncHandler(async (req, res) => {
  const services = await Service.find({}).populate("category");

  if (!services || services.length === 0) {
    throw new ApiError(404, {}, "No Category Data Found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, services, "Services Data Found"));
});

const fetchSingleServiceById = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;

  if (!serviceId) {
    throw new ApiError(404, {}, "Not a valid service Id");
  }
  const service = await Service.findById(serviceId).populate("category");

  if (!service) {
    throw new ApiError(404, {}, "No Service Data Found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, service, "Service Data Found"));
});

const deleteService = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;

  if (!serviceId) {
    throw new ApiError(400, "Service ID is required");
  }

  const service = await Service.findById(serviceId);
  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  const categoryId = service.category;

  const deletedService = await Service.findByIdAndDelete(serviceId);
  if (!deletedService) {
    throw new ApiError(404, "Category not found");
  }

  if (categoryId) {
    await Category.findByIdAndUpdate(categoryId, {
      $pull: { service: serviceId },
    });
  }

  return res.status(200).json(new ApiResponse(200, {}, "Service deleted"));
});

const updateService = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;
  const {
    name,
    description,
    price,
    duration,
    available,
    isFeatured,
    // categoryId,
  } = req.body;
  const image = req.files;

  price = Number(price);
  duration = Number(duration);
  available = available === "true" || available === true;
  isFeatured = isFeatured === "true" || isFeatured === true;

  if (!name || !description || isNaN(price) || isNaN(duration) || !categoryId) {
    throw new ApiError(400, "Required fields are missing or invalid");
  }

  // const category = await Category.findById(categoryId);
  // if (!category) {
  //   throw new ApiError(404, "Category not found");
  // }

  let serviceImage;
  if (image) {
    try {
      const uploaded = await uploadCloudinary(image.path, "services", name);
      serviceImage = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image upload failed"));
      throw new ApiError(500, "Image upload failed");
    }
  }

  const updatedService = await Service.findByIdAndUpdate(serviceId, {
    name,
    description,
    price,
    duration,
    available,
    isFeatured,
    image: serviceImage.secure_url,
  });
});

export {
  createServices,
  fetchAllService,
  fetchSingleServiceById,
  deleteService,
  updateService,
};

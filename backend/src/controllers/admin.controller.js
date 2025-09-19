import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { createTokenForAdmin } from "../utils/generateToken.js";
import { Specialist } from "../schema/specialist.schema.js";
import validator from "validator";
import { uploadCloudinary } from "../services/cloudinary.js";
import { Service } from "../schema/services.schema.js";
import { Category } from "../schema/category.schema.js";

const adminlogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if ([email, password].some((field) => field.trim() === "")) {
    throw new ApiError(400, "All field are required");
  }

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    throw new ApiError(404, "Invalid Credentials");
  } else {
    const getToken = createTokenForAdmin({ email, password });

    return res
      .status(200)
      .json(new ApiResponse(200, getToken, "Admin login Succesfully"));
  }
});

const registerSpecialist = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if ([name, email, password].some((field) => field.trim() === "")) {
    throw new ApiError(400, "All field are required");
  }

  if (!validator.isEmail(email)) {
    throw new ApiError(400, "Email already exists");
  }

  if (password.length < 8) {
    res.json(new ApiResponse(400, {}, "Please enter a strong password"));
    throw new ApiError(400, "Please enter a strong password");
  }
  const specialistData = await Specialist.create({
    name,
    email,
    password,
  });

  if (!specialistData) {
    res.json(
      new ApiResponse(
        500,
        {},
        "Something went wrong while creating Specialist Data"
      )
    );
    throw new ApiError(
      500,
      "Something went wrong while creating Specialist Data"
    );
  }

  // const getToken = createTokenForEntity(userData);
  // console.log(getToken);

  return res
    .status(201)
    .json(new ApiResponse(201, specialistData, "Specialist is registered"));
});

export {
  adminlogin,
  registerSpecialist,
};

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import validator from "validator";
import { User } from "../schema/user.schema.js";
import { createTokenForEntity } from "../utils/generateToken.js";
import { uploadCloudinary } from "../services/cloudinary.js";

// Register User
const registerUser = asyncHandler(async (req, res) => {
  //   const { name, email, password } = req.body;
  const { name, email, password } = req.body;

  if ([name, email, password].some((field) => field?.trim() === "")) {
    res.json(new ApiResponse(400, {}, "All fields are required"));
    throw new ApiError(400, "All fields are required");
  }

  if (!validator.isEmail(email)) {
    res.json(new ApiResponse(400, {}, "User already exists"));
    throw new ApiError(400, "User already exists");
  }

  if (password.length < 8) {
    res.json(new ApiResponse(400, {}, "Please enter a strong password"));
    throw new ApiError(400, "Please enter a strong password");
  }

  const userData = await User.create({
    name,
    email,
    password,
  });

  if (!userData) {
    res.json(
      new ApiResponse(500, {}, "Something went wrong while creating User Data")
    );
    throw new ApiError(500, "Something went wrong while creating User Data");
  }

  // const getToken = createTokenForEntity(userData);
  // console.log(getToken);

  return res
    .status(201)
    .json(new ApiResponse(201, userData, "User is registered"));
});

// Login User
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.json(
      new ApiResponse(400, {}, "Validation Failed", [
        { field: "email", message: "Email is required" },
        { field: "password", message: "Password is too short" },
      ])
    );
    throw new ApiError(400, "Validation Failed", [
      { field: "email", message: "Email is required" },
      { field: "password", message: "Password is too short" },
    ]);
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.json(new ApiResponse(404, {}, "User is not found"));
    throw new ApiError(404, "User is not found");
  }

  const isPasswordValid = await user.comparePassword(password);

  if (isPasswordValid) {
    const getToken = createTokenForEntity(user);
    return res
      .status(200)
      .json(new ApiResponse(200, getToken, "User Loged-in"));
  } else {
    res.status(401).json(new ApiResponse(401, {}, "Invalid password"));
    throw new ApiError(401, "Invalid password");
  }
});

const getUser = asyncHandler(async (req, res) => {
  const userId = req.user._id; // Get user ID from token
  // console.log(req.user);

  const userData = await User.findById(userId).select("-password");
  if (!userData) {
    res.json(new ApiResponse(404, {}, "User Data not found"));
    throw new ApiError(404, "User Data not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, userData, "User Data Found"));
});

const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new ApiError(400, "Both old and new passwords are required");
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  // `req.user` should already be set by verifyJWT middleware
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isOldPasswordCorrect = await user.comparePassword(oldPassword);

  if (!isOldPasswordCorrect) {
    throw new ApiError(401, "Old password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, dob, gender } = req.body;
  const imageFile = req.file;

  if (name || phone || dob || gender) {
    throw new ApiError(400, "Data Missing");
  }

  let avatar;
  if (imageFile) {
    try {
      const uploaded = await uploadCloudinary(imageFile.path);
      avatar = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image upload failed"));
      throw new ApiError(500, "Image upload failed");
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      name,
      phone,
      dob,
      gender,
      avatar: avatar ? avatar.secure_url : undefined,
    },
    { new: true }
  );
  if (!updatedUser) {
    res.json(new ApiResponse(502, {}, "User not updated"));
    throw new ApiError(502, "User not updated");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedUser, "User Profile Updated"));
});
export {
  registerUser,
  loginUser,
  getUser,
  logoutUser,
  changePassword,
  updateProfile,
};

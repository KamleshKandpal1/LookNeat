import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { createTokenForEntity } from "../utils/generateToken.js";
import { Specialist } from "../schema/specialist.schema.js";
import { sendOtpViaSMS } from "../services/sendOTP.js";
import validator from "validator";
import { uploadCloudinary } from "../services/cloudinary.js";
import { sendVerificationCode } from "../services/verifyEmail.js";
import JWT from "jsonwebtoken";

const optStore = new Map();

const sendSpecialistOtp = asyncHandler(async (req, res) => {
  const { phone } = req.body;
  // console.log("Phone no:", phone);

  if (!phone) throw new ApiError(400, "Phone number is required");

  let specialist = await Specialist.findOne({ phone });

  if (!specialist) {
    specialist = await Specialist.create({ phone });
  }

  if (optStore.has(phone)) {
    throw new ApiError(429, "OTP is already sent. Try again in 5 minutes");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  optStore.set(phone, otp);

  setTimeout(() => optStore.delete(phone), 10 * 60 * 1000);

  await sendOtpViaSMS(phone, otp);
  // console.log("OTP Sent:", otp);
  // console.log("Stored OTP:", optStore.get(phone));

  return res
    .status(200)
    .json(new ApiResponse(200, otp, "OTP sent successfully"));
});

const verifySpecialistOtp = asyncHandler(async (req, res) => {
  const { phone, otp } = req.body;
  // console.log("Phone during verification:", phone);
  // console.log("OTP entered:", otp);

  if (!phone || !otp) throw new ApiError(400, "Phone and OTP are required");

  const validOtp = optStore.get(phone);
  // console.log("OTP stored in Map:", optStore.get(phone));

  if (otp !== validOtp) throw new ApiError(401, "Invalid or expired OTP");

  const specialist = await Specialist.findOne({ phone });
  if (!specialist) throw new ApiError(404, "Specialist not found");

  const getToken = createTokenForEntity(specialist);

  optStore.delete(phone);

  return res
    .status(200)
    .json(new ApiResponse(200, getToken, "OTP verified successfully"));
});

const registerSpecialist = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Validate required fields
  if ([name, email, password].some((field) => !field?.trim())) {
    throw new ApiError(400, "All fields are required");
  }

  // Check for valid email format
  if (!validator.isEmail(email)) {
    throw new ApiError(400, "Invalid email format");
  }

  // Check if email already exists
  const existingEmail = await Specialist.findOne({ email });
  if (existingEmail) {
    throw new ApiError(409, "Email already exists");
  }

  // Check if phone already exists (optional, only if phone is given)
  if (phone) {
    const existingPhone = await Specialist.findOne({ phone });
    if (existingPhone) {
      throw new ApiError(409, "Phone number already exists");
    }
  }

  // Validate password strength
  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters long");
  }

  // Prepare specialist data
  const newSpecialist = { name, email, password };
  if (phone) newSpecialist.phone = phone;

  // Create Specialist
  const specialistData = await Specialist.create(newSpecialist);

  if (!specialistData) {
    throw new ApiError(
      500,
      "Something went wrong while creating Specialist Data"
    );
  }

  return res
    .status(201)
    .json(new ApiResponse(201, specialistData, "Specialist is registered"));
});

const loginSpecialist = asyncHandler(async (req, res) => {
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

  const specialist = await Specialist.findOne({ email });

  if (!specialist) {
    res.json(new ApiResponse(404, {}, "User is not found"));
    throw new ApiError(404, "User is not found");
  }

  const isPasswordValid = await specialist.comparePassword(password);

  if (isPasswordValid) {
    const getToken = createTokenForEntity(specialist);
    return res
      .status(200)
      .json(new ApiResponse(200, getToken, "Specialist Loged-in"));
  } else {
    res.status(401).json(new ApiResponse(401, {}, "Invalid password"));
    throw new ApiError(401, "Invalid password");
  }
});

const getSpecialist = asyncHandler(async (req, res) => {
  const specialistId = req.specialist._id;
  // console.log(specialistId);

  const specialistData = await Specialist.findById(specialistId).select(
    "-password"
  );

  if (!specialistData) {
    res.json(new ApiResponse(404, {}, "Specialist Data not found"));
    throw new ApiError(404, "Specialist Data not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, specialistData, "Specialist Data Found"));
});

// const getUser = asyncHandler(async (req, res) => {
//   const userId = req.user._id; // Get user ID from token
//   // console.log(req.user);

//   const userData = await User.findById(userId).select("-password");
//   if (!userData) {
//     res.json(new ApiResponse(404, {}, "User Data not found"));
//     throw new ApiError(404, "User Data not found");
//   }

//   return res
//     .status(200)
//     .json(new ApiResponse(200, userData, "User Data Found"));
// });

const logoutSpecialist = asyncHandler(async (req, res) => {
  res.clearCookie("token");
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

const updateSpecialistProfile = asyncHandler(async (req, res) => {
  const specialistId = req.specialist._id;

  const { name, email, phone, gender, bio, skills, location } = req.body;
  const photo = req.file;

  if ([name, gender].some((field) => field.trim() === "")) {
    throw new ApiError(400, "All field are required");
  }

  let profileImg;
  if (photo) {
    try {
      const uploaded = await uploadCloudinary(photo.path);
      profileImg = uploaded;
    } catch (error) {
      res.json(new ApiResponse(500, {}, "Image upload failed"));
      throw new ApiError(500, "Image upload failed");
    }
  }
  const updatedSpecialist = await Specialist.findByIdAndUpdate(
    specialistId,
    {
      name,
      email,
      phone,
      gender,
      photo: profileImg ? profileImg.secure_url : undefined,
      bio,
      skills,
      location,
    },
    { new: true }
  );

  if (!updatedSpecialist) {
    res.json(new ApiResponse(502, {}, "Specialist not updated"));
    throw new ApiError(502, "Specialist not updated");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedSpecialist, "Specialist Profile updated")
    );
});

const generateCodeForPasswordChange = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) throw new ApiError(400, "Email is required");

  const specialist = await Specialist.findOne({ email });
  if (!specialist) throw new ApiError(404, "Specialist not found");

  const verificationCode = Math.floor(
    100000 + Math.random() * 900000
  ).toString();

  // console.table([{ email, code: verificationCode }]);
  optStore.set(email, verificationCode);

  setTimeout(() => optStore.delete(email), 10 * 60 * 1000);

  await sendVerificationCode(email, verificationCode);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Verification code sent successfully"));
});

const verifyCodeForPasswordChange = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) throw new ApiError(400, "Email and OTP are required");

  const normalizedEmail = email.trim().toLowerCase();
  const validOtp = optStore.get(normalizedEmail);

  // console.log("Stored OTP:", validOtp, "Entered OTP:", otp);

  if (!validOtp) {
    throw new ApiError(401, "OTP expired or not found. Please request again.");
  }

  if (otp !== validOtp) {
    throw new ApiError(401, "Invalid OTP");
  }

  const specialist = await Specialist.findOne({ email: normalizedEmail });
  if (!specialist) throw new ApiError(404, "Specialist not found");

  const token = JWT.sign(
    { _id: specialist._id, purpose: "password-reset" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  optStore.delete(normalizedEmail);
  return res
    .status(200)
    .json(new ApiResponse(200, { token }, "OTP verified successfully"));
});

const changeSpecialistPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw new ApiError(400, "Token and new password are required");
  }

  const decoded = JWT.verify(token, process.env.JWT_SECRET);

  if (decoded.purpose !== "password-reset") {
    throw new ApiError(401, "Invalid token purpose");
  }

  const specialist = await Specialist.findById(decoded._id);
  if (!specialist) {
    throw new ApiError(404, "Specialist not found");
  }
  specialist.password = newPassword;
  await specialist.save();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Password changed succesfully"));
});

 

export {
  sendSpecialistOtp,
  loginSpecialist,
  registerSpecialist,
  verifySpecialistOtp,
  getSpecialist,
  logoutSpecialist,
  updateSpecialistProfile,
  generateCodeForPasswordChange,
  verifyCodeForPasswordChange,
  changeSpecialistPassword,
};

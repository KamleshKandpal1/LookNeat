import { validateToken } from "../utils/generateToken.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../schema/user.schema.js";
import { Specialist } from "../schema/specialist.schema.js";

// export const verifyJWT = async (req, res, next) => {
//   try {
//     let token =
//       req.cookies?.token ||
//       req.header("Authorization")?.replace("Bearer ", "").trim();
//     // console.log("Toekn from auth", token);

//     if (!token) {
//       throw new ApiError(401, "Not Authorized. Please log in again!");
//     }

//     const decodeToken = validateToken(token);

//     if (decodeToken.email !== process.env.ADMIN_EMAIL) {
//       throw new ApiError(401, "Not Authorized. Please log in again!");
//     }
//     req.admin = decodeToken;
//     console.log(req.admin);

//     next();
//   } catch (error) {
//     console.log("JWT verification error:", error.message);
//     throw new ApiError(401, error?.message || "Invalid access token");
//   }
// };

const extractedToken = (req) =>
  req.cookies?.token ||
  req.header("Authorization")?.replace("Bearer ", "").trim();

const verifyAdminJWT = async (req, res, next) => {
  try {
    const token = extractedToken(req);
    if (!token) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    const decodeToken = validateToken(token);

    if (decodeToken.email !== process.env.ADMIN_EMAIL) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    req.admin = decodeToken;
    // console.log("Admin:", req.admin);

    next();
  } catch (error) {
    console.log("Admin JWT verification error:", error.message);
    throw new ApiError(401, error?.message || "Invalid admin access token");
  }
};

const verifyUserJWT = async (req, res, next) => {
  try {
    const token = extractedToken(req);
    // console.log("token", token);
    if (!token) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    const decodeToken = validateToken(token);
    // console.log(decodeToken);

    // if (decodeToken.id !== (await User.findById(decodeToken.id))) {
    //   throw new ApiError(401, "Not Authorized. Please log in again!");
    // }
    req.user = decodeToken;
    // console.log(req.body.userId);

    next();
  } catch (error) {
    console.log("Admin JWT verification error:", error.message);
    throw new ApiError(401, error?.message || "Invalid admin access token");
  }
};

const verifySpecialistJWT = async (req, res, next) => {
  try {
    const token = extractedToken(req);
    // console.log("Specialist token", token);

    if (!token) {
      throw new ApiError(401, "Not Authorized. Please log in again!");
    }
    const decodeToken = validateToken(token);
    // console.log("decodeToken", decodeToken);

    // if (decodeToken.id !== (await Specialist.findById(decodeToken.id))) {
    //   throw new ApiError(401, "Not Authorized. Please log in again!");
    // }
    req.specialist = decodeToken;
    // console.log(req.specialist);

    next();
  } catch (error) {
    console.log("Admin JWT verification error:", error.message);
    throw new ApiError(401, error?.message || "Invalid admin access token");
  }
};

export { verifyAdminJWT, verifyUserJWT, verifySpecialistJWT };

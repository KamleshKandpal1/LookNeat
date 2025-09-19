import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadCloudinary = async (
  localFilePath,
  schemaName = "misc",
  entityName = "general",
  type = "auto"
) => {
  try {
    if (!localFilePath) return null;

    const folder = `lookneat/${schemaName}/${entityName}`;

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: type,
      folder: folder,
    });

    // console.log("File uplaod to Cloudinary", response.url);

    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);

    return response;
  } catch (error) {
    console.error("Cloudinary upload error:", error);

    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    return null;
  }
};

const uploadMultipleFiles = async (files, schemaName, entityName) => {
  const uploadedFiles = [];

  for (const file of files) {
    const uplaoded = await uploadCloudinary(file.path, schemaName, entityName);
    if (uplaoded) uploadedFiles.push(uplaoded.secure_url);
  }
  return uploadedFiles;
};

function extractPublicIdFromUrl(url) {
  if (!url) return null;

  const urlParts = url.split("/lookneat/");
  if (urlParts.length < 2) return null;

  const pathWithExtension = "lookneat/" + urlParts[1]; // properly reconstruct from split
  const withoutExtension = pathWithExtension.split(".")[0]; // remove .jpg/.mp4/etc

  return withoutExtension;
}

export { uploadCloudinary, uploadMultipleFiles, extractPublicIdFromUrl };

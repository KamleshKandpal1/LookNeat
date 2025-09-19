import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const rawName = req.user?.name || "anonymous";
    const userName = rawName.trim().toLowerCase().replace(/\s+/g, "_");
    const folderPath = path.join("public", "uploads", userName);

    fs.mkdirSync(folderPath, { recursive: true });

    cb(null, folderPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const orignalName = file.originalname;
    const ext = path.extname(orignalName);
    const base = path.basename(orignalName, ext);
    cb(null, `${base}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({ storage });
export { upload };

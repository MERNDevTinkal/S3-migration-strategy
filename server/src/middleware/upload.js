import multer from "multer";
import multerS3 from "multer-s3";
import path from "path";
import s3Client from "../config/s3.js";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "application/zip",
  "application/x-zip-compressed"
]);

const getUploadSubFolder = (mimeType) => {
  if (mimeType.startsWith("image/")) {
    return "images";
  }
  if (mimeType.startsWith("video/")) {
    return "videos";
  }
  if (mimeType.startsWith("audio/")) {
    return "audio";
  }
  return "docs";
};

const bucketName = process.env.AWS_BUCKET_NAME || "bondy-s3-user";
console.log("🔍 S3 Upload Middleware Loading...");
console.log("📦 Bucket Name:", bucketName);
console.log("🌍 AWS Region:", process.env.AWS_REGION);

const storage = multerS3({
  s3: s3Client,
  bucket: bucketName,

  key: (_req, file, cb) => {
    const subFolder = getUploadSubFolder(file.mimetype);
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_");

    const fileName = `uploads/${subFolder}/${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`;
    cb(null, fileName);
  },

  metadata: (_req, file, cb) => {
    cb(null, {
      fieldName: file.fieldname
    });
  }
});

const fileFilter = (_req, file, cb) => {
  if (allowedMimeTypes.has(file.mimetype)) {
    return cb(null, true);
  }

  return cb(new Error("Unsupported file type"));
};

export const uploadAttachments = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
}).array("attachments", 10);

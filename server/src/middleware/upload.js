import multer from "multer";
import multerS3 from "multer-s3";
import path from "path";
import s3Client from "../config/s3.js";

// Ye wo file types hain jisse hum accept karenge (images, videos, audio, documents)
// Agar koi aur type bhejega toh error milega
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

// MIME type ke basis par folder decide karna
// Jaise image/ files ko "images" folder mein, video/ ko "videos" mein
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

// Bucket name ko ensure karna
const bucketName = process.env.AWS_BUCKET_NAME || "bondy-s3-user";
console.log("🔍 S3 Upload Middleware Loading...");
console.log("📦 Bucket Name:", bucketName);
console.log("🌍 AWS Region:", process.env.AWS_REGION);

// S3 storage configuration - multer-s3 use kar rahe hain local disk ke bajaye S3 ke liye
const storage = multerS3({
  s3: s3Client, // AWS S3 client
  bucket: bucketName, // AWS S3 bucket ka naam - .env se aata hai
  
  // Key = S3 mein file ka path kaisa hona chahiye
  // Example: "uploads/images/timestamp-randomnum-filename.jpg"
  key: (_req, file, cb) => {
    const subFolder = getUploadSubFolder(file.mimetype); // File type ke basis par folder
    const ext = path.extname(file.originalname); // Filename ka extension nikaalna
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_"); // Safe filename bananaa
    
    // Unique filename bananaa taakee collision na ho
    const fileName = `uploads/${subFolder}/${Date.now()}-${Math.round(Math.random() * 1e6)}-${base}${ext}`;
    cb(null, fileName);
  },
  
  // Metadata = S3 mein file ke properties (content-type, etc)
  metadata: (_req, file, cb) => {
    cb(null, {
      fieldName: file.fieldname
    });
  }
});

// File type validation - kewal allowed MIME types hi accept hone chahiye
const fileFilter = (_req, file, cb) => {
  if (allowedMimeTypes.has(file.mimetype)) {
    return cb(null, true); // Accept kar do
  }
  
  return cb(new Error("Unsupported file type")); // Reject kar do
};

// Multer middleware banaao - S3 ke liye configured
export const uploadAttachments = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB se bada file accept na hone de
  }
}).array("attachments", 10); // Maximum 10 files ek baar mein upload kar sakte ho

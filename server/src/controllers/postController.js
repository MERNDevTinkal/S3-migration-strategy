import { DeleteObjectCommand } from "@aws-sdk/client-s3"; // S3 se file delete karne ke liye
import s3Client from "../config/s3.js"; // AWS S3 client
import Post from "../models/Post.js"; // Database model

const resolveAttachmentS3Url = (attachment = {}) => {
  if (attachment.s3Url) {
    return attachment.s3Url;
  }

  if (attachment.fileName) {
    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${attachment.fileName}`;
  }

  const normalizedPath = String(attachment.path || "").replace(/^\/+/, "");
  if (normalizedPath) {
    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${normalizedPath}`;
  }

  return "";
};

const serializePostWithUrls = (postDoc) => {
  const post = postDoc?.toObject ? postDoc.toObject() : postDoc;
  if (!post) return post;

  return {
    ...post,
    attachments: Array.isArray(post.attachments)
      ? post.attachments.map((item) => ({
          ...item,
          s3Url: resolveAttachmentS3Url(item)
        }))
      : []
  };
};

// Multer-S3 se aaye huye files ko database-friendly format mein convert karna
// S3 se jo metadata milta hai, usse URL banana hai
const buildAttachmentData = (files = []) => {
  return files.map((file) => {
    // Multer-S3 se file.key milta hai jo S3 path hai (uploads/images/filename.jpg)
    // Multer-S3 se file.bucket milta hai jisse full S3 URL ban sakta hai
    const s3Url = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${file.key}`;
    
    return {
      originalName: file.originalname, // Original filename jo user ne select ki thi
      fileName: file.key, // S3 mein stored filename (S3 path)
      mimeType: file.mimetype, // File ka type (image/jpeg, etc)
      size: file.size, // File ka size bytes mein
      s3Url: s3Url, // S3 mein file ka full URL
      path: `/${file.key}` // Path format (for compatibility)
    };
  });
};

// S3 se file delete karna - delete command bhejte hain
const deleteS3File = async (fileKey) => {
  try {
    if (!fileKey) return; // Agar key nahi hai toh delete mat kar
    
    // S3 delete command bana ke bhej de
    const deleteCommand = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileKey // S3 mein file ka path
    });
    
    await s3Client.send(deleteCommand); // Command execute kar
  } catch (error) {
    // Agar error aaye toh ignore kar, continue kar
    console.error("S3 deletion error:", error);
  }
};

// Post create karna - files S3 mein jayengi
export const createPost = async (req, res, next) => {
  try {
    const { title, about } = req.body; // Form se title aur about naio

    if (!title || !about) {
      // Agar title ya about missing hai toh S3 se uploaded files delete kar de
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await deleteS3File(file.key);
        }
      }
      return res.status(400).json({ success: false, message: "Title and about are required" });
    }

    // Post database mein save kar
    const post = await Post.create({
      user: req.user._id, // Current logged-in user
      title,
      about,
      attachments: buildAttachmentData(req.files) // S3 files ko format mein convert kar
    });

    return res.status(201).json({ success: true, post: serializePostWithUrls(post) });
  } catch (error) {
    // Agar error ho toh S3 se files delete kar de (cleanup)
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteS3File(file.key);
      }
    }
    return next(error);
  }
};

// Sabhi posts fetch karna (current user ke)
export const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: req.user._id }).sort({ createdAt: -1 }); // Latest first
    return res.json({ success: true, posts: posts.map((post) => serializePostWithUrls(post)) });
  } catch (error) {
    return next(error);
  }
};

// Single post fetch karna by ID
export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    return res.json({ success: true, post: serializePostWithUrls(post) });
  } catch (error) {
    return next(error);
  }
};

// Post update karna (title, about, files)
export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      // Post nahi mila toh naye files S3 se delete kar de
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await deleteS3File(file.key);
        }
      }
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const { title, about } = req.body;

    // Title update kar agar naya value di gai ho
    if (typeof title === "string" && title.trim()) {
      post.title = title;
    }

    // About update kar agar naya value di gai ho
    if (typeof about === "string" && about.trim()) {
      post.about = about;
    }

    // Agar naye files upload hue ho toh purani files delete kar
    if (Array.isArray(req.files) && req.files.length > 0) {
      if (Array.isArray(post.attachments)) {
        // Purani sabhi files ko S3 se delete kar
        for (const attachment of post.attachments) {
          await deleteS3File(attachment.fileName);
        }
      }
      // Naye files ko save kar
      post.attachments = buildAttachmentData(req.files);
    }

    await post.save(); // Database mein save kar

    return res.json({ success: true, post: serializePostWithUrls(post) });
  } catch (error) {
    // Cleanup - naye files ko S3 se delete kar
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteS3File(file.key);
      }
    }
    return next(error);
  }
};

// Post delete karna - post aur uske sare files S3 se delete hone chahiye
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    // Post ke sare attached files ko S3 se delete kar
    if (Array.isArray(post.attachments)) {
      for (const attachment of post.attachments) {
        await deleteS3File(attachment.fileName); // S3 key se delete kar
      }
    }

    return res.json({ success: true, message: "Post deleted" });
  } catch (error) {
    return next(error);
  }
};

import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import s3Client from "../config/s3.js";
import Post from "../models/Post.js";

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

const buildAttachmentData = (files = []) => {
  return files.map((file) => {
    const s3Url = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${file.key}`;

    return {
      originalName: file.originalname,
      fileName: file.key,
      mimeType: file.mimetype,
      size: file.size,
      s3Url: s3Url,
      path: `/${file.key}`
    };
  });
};

const deleteS3File = async (fileKey) => {
  try {
    if (!fileKey) return;

    const deleteCommand = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileKey
    });

    await s3Client.send(deleteCommand);
  } catch (error) {
    console.error("S3 deletion error:", error);
  }
};

export const createPost = async (req, res, next) => {
  try {
    const { title, about } = req.body;

    if (!title || !about) {
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await deleteS3File(file.key);
        }
      }
      return res.status(400).json({ success: false, message: "Title and about are required" });
    }

    const post = await Post.create({
      user: req.user._id,
      title,
      about,
      attachments: buildAttachmentData(req.files)
    });

    return res.status(201).json({ success: true, post: serializePostWithUrls(post) });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteS3File(file.key);
      }
    }
    return next(error);
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, posts: posts.map((post) => serializePostWithUrls(post)) });
  } catch (error) {
    return next(error);
  }
};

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

export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await deleteS3File(file.key);
        }
      }
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const { title, about } = req.body;

    if (typeof title === "string" && title.trim()) {
      post.title = title;
    }

    if (typeof about === "string" && about.trim()) {
      post.about = about;
    }

    if (Array.isArray(req.files) && req.files.length > 0) {
      if (Array.isArray(post.attachments)) {
        for (const attachment of post.attachments) {
          await deleteS3File(attachment.fileName);
        }
      }
      post.attachments = buildAttachmentData(req.files);
    }

    await post.save();

    return res.json({ success: true, post: serializePostWithUrls(post) });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteS3File(file.key);
      }
    }
    return next(error);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if (Array.isArray(post.attachments)) {
      for (const attachment of post.attachments) {
        await deleteS3File(attachment.fileName);
      }
    }

    return res.json({ success: true, message: "Post deleted" });
  } catch (error) {
    return next(error);
  }
};

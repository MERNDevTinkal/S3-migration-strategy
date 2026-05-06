import fs from "fs";
import path from "path";
import Post from "../models/Post.js";

const buildAttachmentData = (files = []) => {
  return files.map((file) => {
    const normalizedDestination = String(file.destination || "").replace(/\\/g, "/");
    const destinationParts = normalizedDestination.split("/");
    const folderName = destinationParts[destinationParts.length - 1] || "docs";

    return {
      originalName: file.originalname,
      fileName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      path: `/uploads/${folderName}/${file.filename}`
    };
  });
};

const cleanupFiles = (files = []) => {
  files.forEach((file) => {
    if (file?.path) {
      fs.unlink(file.path, () => {});
    }
  });
};

const deleteStoredAttachment = (attachment) => {
  if (!attachment?.path) {
    if (attachment?.fileName) {
      fs.unlink(path.join(process.cwd(), "uploads", attachment.fileName), () => {});
    }
    return;
  }

  const relativePath = attachment.path.replace(/^\/+/, "");
  fs.unlink(path.join(process.cwd(), relativePath), () => {});
};

export const createPost = async (req, res, next) => {
  try {
    const { title, about } = req.body;

    if (!title || !about) {
      cleanupFiles(req.files);
      return res.status(400).json({ success: false, message: "Title and about are required" });
    }

    const post = await Post.create({
      user: req.user._id,
      title,
      about,
      attachments: buildAttachmentData(req.files)
    });

    return res.status(201).json({ success: true, post });
  } catch (error) {
    cleanupFiles(req.files);
    return next(error);
  }
};

export const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, posts });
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

    return res.json({ success: true, post });
  } catch (error) {
    return next(error);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });

    if (!post) {
      cleanupFiles(req.files);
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
        post.attachments.forEach((item) => {
          deleteStoredAttachment(item);
        });
      }
      post.attachments = buildAttachmentData(req.files);
    }

    await post.save();

    return res.json({ success: true, post });
  } catch (error) {
    cleanupFiles(req.files);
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
      post.attachments.forEach((item) => {
        deleteStoredAttachment(item);
      });
    }

    return res.json({ success: true, message: "Post deleted" });
  } catch (error) {
    return next(error);
  }
};

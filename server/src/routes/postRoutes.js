import express from "express";
import {
  createPost,
  deletePost,
  getPostById,
  getPosts,
  updatePost
} from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";
import { uploadAttachments } from "../middleware/upload.js";

const router = express.Router();

router.use(protect);

router.post("/", uploadAttachments, createPost);
router.get("/", getPosts);
router.get("/:id", getPostById);
router.put("/:id", uploadAttachments, updatePost);
router.delete("/:id", deletePost);

export default router;

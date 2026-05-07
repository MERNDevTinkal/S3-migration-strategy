import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    about: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },
    attachments: [
      {
        originalName: String,
        fileName: String,
        mimeType: String,
        size: Number,
        s3Url: String,
        path: String
      }
    ]
  },
  { timestamps: true }
);

const Post = mongoose.model("Post", postSchema);

export default Post;

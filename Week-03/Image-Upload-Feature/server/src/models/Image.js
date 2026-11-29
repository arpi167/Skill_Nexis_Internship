import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      unique: true,
    },
    url: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    size: {
      type: Number,
      required: true,
      min: 1,
      max: 5 * 1024 * 1024,
    },
  },
  { timestamps: true },
);

imageSchema.index({ createdAt: -1 });

export const Image = mongoose.model("UploadedImage", imageSchema);

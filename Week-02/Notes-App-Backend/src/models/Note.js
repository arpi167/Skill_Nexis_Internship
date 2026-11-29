import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    content: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NoteAppUser",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

noteSchema.index({ owner: 1, updatedAt: -1 });

export const Note = mongoose.model("Note", noteSchema);

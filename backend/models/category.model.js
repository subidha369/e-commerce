
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    // Used to prevent duplicate names regardless of letter case.
    nameKey: {
      type: String,
      unique: true,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    image: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

categorySchema.pre("validate", function () {
  if (this.name) {
    this.name = this.name.trim();
    this.nameKey = this.name.toLowerCase();
  }
});

export const Category =
  mongoose.models.Category ||
  mongoose.model("Category", categorySchema);

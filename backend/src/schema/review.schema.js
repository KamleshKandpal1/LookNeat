import mongoose, { model, Schema } from "mongoose";

const reviewSchema = new Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    specialist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Specialist", // Optional: for specialist-based reviews
    },
    images: [
      {
        type: String, // Optional: URLs of uploaded review images
      },
    ],
    isVerified: {
      type: Boolean,
      default: false, // Mark if review is verified by admin
    },
    repliedByAdmin: {
      type: String, // Optional: admin's response to review
    },
  },
  { timestamps: true }
);

export const Review = model("Review", reviewSchema);

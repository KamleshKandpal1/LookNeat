import mongoose, { model, Schema } from "mongoose";

const bookingSchema = new Schema(
  {
    date: {
      type: String,
      required: true,
    },
    timing: {
      type: String,
      required: true,
    },
     status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refunded"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "online"],
    },
    price: {
      type: Number,
      required: true,
    },
    specialists: [{ type: mongoose.Schema.Types.ObjectId, ref: "Specialist" }],
    services: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    ],
    users: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ],
  },
  { timestamps: true }
);

export const Booking = model("Booking", bookingSchema);

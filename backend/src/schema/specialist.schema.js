import mongoose, { model, Schema } from "mongoose";
import bcrypt from "bcrypt";
const specialistSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // allows multiple nulls
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      // unique: true,
      sparse: true, // allows multiple nulls
      // trim: true,
    },
    password: {
      type: String,
      minlength: 8,
    },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    // experience: {
    //   type: Number,
    //   required: true,
    // },
    photo: {
      type: String,
      // required: true,
      default: "http://localhost:4567/public/services/default.png",
    },
    bio: { type: String },
    skills: [String],
    rating: { type: Number, default: 0 },
    availableDays: [String],
    availableSlots: [String],
    isActive: { type: Boolean, default: true },
    location: { type: String },
    workingSince: { type: Date },
    bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }],
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
  },
  { timestamps: true }
);

// Hash password before saving
specialistSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

// Password comparison
specialistSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const Specialist = model("Specialist", specialistSchema);

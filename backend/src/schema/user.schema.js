import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar: { type: String },
    phone: { type: String, default: "000-0000-000" },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      default: "other",
    },

    dob: { type: Date, default: null},
    bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: "Booking" }],
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
  },
  { timestamps: true }
);

// 🔐 Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // skip if password not modified
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);

    // Set default avatar based on gender

    if (!this.avatar) {
      if (this.gender === "male") {
        this.avatar = "http://localhost:4567/public/avatars/boy.png";
      } else if (this.gender === "female") {
        this.avatar = "http://localhost:4567/public/avatars/woman.png";
      } else {
        this.avatar = "http://localhost:4567/public/avatars/other.png";
      }
    }

    return next();
  } catch (err) {
    return next(err);
  }
});

// ✅ Password comparison method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model("User", userSchema);

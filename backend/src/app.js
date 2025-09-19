import express, { urlencoded } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(
  express.json({
    limit: "30kb",
  })
);

app.use(
  urlencoded({
    extended: true,
    limit: "30kb",
  })
);
app.use("/public", express.static("public"));
app.use(cookieParser());

// Routes
import userRoutes from "./routes/user.route.js";
import adminRoutes from "./routes/admin.route.js";
import specialistRoutes from "./routes/specialist.route.js";
import categoryRoutes from "./routes/category.route.js";
import serviceRoutes from "./routes/service.route.js";
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/specialist", specialistRoutes);
app.use("/api/v1/category", categoryRoutes);
app.use("/api/v1/service", serviceRoutes);

export { app };

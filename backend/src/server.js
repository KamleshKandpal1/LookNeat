import dotenv from "dotenv";
import { app } from "./app.js";
import connectDB from "./db/index.js";

dotenv.config({
  path: "./.env",
});

app.get("/", (req, res) => {
  res.send("Api working fine");
});

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 3368, () => {
      console.log(`Server is running at http://localhost:${process.env.PORT}`);
    });
    app.on("error", () => {
      console.log("Err!!", error);
      throw error;
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed!!", err);
  });

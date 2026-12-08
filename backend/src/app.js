import express from "express";
import cors from "cors";
import errorHandler from "./middlewares/errorHandler.js";

import userRoutes from "../src/routes/auth.route.js";

const app = express();

app.use(cors());
app.use(express.json());



app.use("/api/auth", userRoutes);





app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "GeoAssist API running" });
});

app.use(errorHandler);
export default app;

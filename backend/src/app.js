import express from "express";
import cors from "cors";
import errorHandler from "./middlewares/errorHandler.js";

import userRoutes from "../src/routes/auth.route.js";
import secteurRoutes from "../src/routes/secteur.route.js"

const app = express();

app.use(cors());
app.use(express.json());



app.use("/api/auth", userRoutes);
app.use("/api/secteurs",secteurRoutes)





app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "GeoAssist API running" });
});

app.use(errorHandler);
export default app;

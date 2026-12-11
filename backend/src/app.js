import express from "express";
import cors from "cors";
import errorHandler from "./middlewares/errorHandler.js";

import userRoutes from "../src/routes/auth.route.js";
import secteurRoutes from "../src/routes/secteur.route.js"
import siteRoutes from "../src/routes/site.route.js"
import interventionRoutes from "../src/routes/intervention.route.js"
import technicienRoutes from "../src/routes/technicien.routes.js"
import statistiqueRoutes from "../src/routes/statistique.route.js"

import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());



app.use("/api/auth", userRoutes);
app.use("/api/secteurs",secteurRoutes)
app.use("/api/sites",siteRoutes)
app.use("/api/interventions",interventionRoutes)
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes);






app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "GeoAssist API running" });
});

app.use(errorHandler);
export default app;

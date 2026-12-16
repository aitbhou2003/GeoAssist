import "dotenv/config";
import { createServer } from "node:http";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { initializeSocket } from "./src/realtime/socket.js";
import { backfillInterventionSlaDeadlines } from "./src/services/sla.service.js";
import { startSlaOverdueMonitor } from "./src/services/slaMonitor.service.js";

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);
initializeSocket(httpServer);

const startServer = async () => {
  await connectDB();
  const updatedSlaRecords = await backfillInterventionSlaDeadlines();
  if (updatedSlaRecords > 0) {
    console.log(`Échéances SLA complétées pour ${updatedSlaRecords} interventions existantes`);
  }
  startSlaOverdueMonitor();
  httpServer.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
  });
};

startServer();

import express from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));

const httpServer = createServer(app);

registerRoutes(httpServer, app).then((server) => {
  const port = parseInt(process.env.PORT || "3000", 10);
  server.listen(port, "0.0.0.0", () => {
    console.log(`NutriScan API server running on http://localhost:${port}`);
  });
});

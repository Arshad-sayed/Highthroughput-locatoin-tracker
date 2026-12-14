import express, { type Express } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app: Express = express();

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

const frontendPath = path.resolve(currentDirectory, "../../frontend/public");

app.use(express.json());
app.use(express.static(frontendPath));

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "server is up and running",
  });
});

export default app;

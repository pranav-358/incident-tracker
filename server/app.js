const express = require("express");
const cors = require("cors");
const incidentRoutes = require("./routes/incidentRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Incident Tracker API is running",
  });
});

// Incident API routes
app.use("/api/incidents", incidentRoutes);

// Error handling middlewares (must stay after all routes)
app.use(notFound);
app.use(errorHandler);

module.exports = app;

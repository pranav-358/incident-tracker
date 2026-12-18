const express = require("express");
const {
  getIncidentSummary,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require("../controllers/incidentController");

const router = express.Router();

// Keep static "/summary" BEFORE dynamic "/:id" so Express does not treat "summary" as an ID
router.get("/summary", getIncidentSummary);

router.route("/").get(getIncidents).post(createIncident);

router
  .route("/:id")
  .get(getIncidentById)
  .patch(updateIncident)
  .delete(deleteIncident);

module.exports = router;

const Incident = require("../models/Incident");

// Escapes special regex characters so search input like "(auth)" never crashes MongoDB
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get summary counts for dashboard cards
// @route   GET /api/incidents/summary
const getIncidentSummary = async (req, res, next) => {
  try {
    const [total, open, investigating, resolved, criticalOpen] =
      await Promise.all([
        Incident.countDocuments(),
        Incident.countDocuments({ status: "Open" }),
        Incident.countDocuments({ status: "Investigating" }),
        Incident.countDocuments({ status: "Resolved" }),
        Incident.countDocuments({
          severity: "Critical",
          status: { $ne: "Resolved" },
        }),
      ]);

    res.status(200).json({
      success: true,
      data: { total, open, investigating, resolved, criticalOpen },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all incidents (supports ?status=&severity=&search=)
// @route   GET /api/incidents
const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (severity && severity !== "All") {
      filter.severity = severity;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { title: regex },
        { service: regex },
        { description: regex },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single incident by ID
// @route   GET /api/incidents/:id
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      const error = new Error("Incident not found");
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new incident
// @route   POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const {
      title,
      service,
      description,
      severity,
      status,
      resolutionNotes,
      githubUrl,
    } = req.body;

    const finalStatus = status || "Open";
    const trimmedNotes =
      typeof resolutionNotes === "string" ? resolutionNotes.trim() : "";

    // Business rule: cannot resolve an incident without documenting the fix
    if (finalStatus === "Resolved" && !trimmedNotes) {
      const error = new Error(
        "Resolution notes are required before marking an incident as Resolved."
      );
      error.statusCode = 400;
      return next(error);
    }

    const incident = await Incident.create({
      title,
      service,
      description,
      severity,
      status: finalStatus,
      resolutionNotes: trimmedNotes,
      githubUrl,
    });

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing incident
// @route   PATCH /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      const error = new Error("Incident not found");
      error.statusCode = 404;
      return next(error);
    }

    const allowedFields = [
      "title",
      "service",
      "description",
      "severity",
      "status",
      "resolutionNotes",
      "githubUrl",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field];
      }
    });

    const trimmedNotes =
      typeof incident.resolutionNotes === "string"
        ? incident.resolutionNotes.trim()
        : "";

    if (incident.status === "Resolved" && !trimmedNotes) {
      const error = new Error(
        "Resolution notes are required before marking an incident as Resolved."
      );
      error.statusCode = 400;
      return next(error);
    }

    const updatedIncident = await incident.save();

    res.status(200).json({
      success: true,
      data: updatedIncident,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an incident
// @route   DELETE /api/incidents/:id
const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      const error = new Error("Incident not found");
      error.statusCode = 404;
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidentSummary,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};

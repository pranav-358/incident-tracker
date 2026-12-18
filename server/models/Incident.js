const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide an incident title."],
      trim: true,
      minlength: [5, "Title must be at least 5 characters."],
      maxlength: [120, "Title cannot exceed 120 characters."],
    },
    service: {
      type: String,
      required: [true, "Please provide the affected service."],
      trim: true,
      maxlength: [60, "Service name cannot exceed 60 characters."],
    },
    description: {
      type: String,
      required: [true, "Please provide an incident description."],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters."],
    },
    severity: {
      type: String,
      enum: {
        values: ["Low", "Medium", "High", "Critical"],
        message: "{VALUE} is not a valid severity.",
      },
      default: "Medium",
    },
    status: {
      type: String,
      enum: {
        values: ["Open", "Investigating", "Resolved"],
        message: "{VALUE} is not a valid status.",
      },
      default: "Open",
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Resolution notes cannot exceed 1000 characters."],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) => !value || /^https:\/\/github\.com\/.+/.test(value),
        message: "GitHub URL must start with https://github.com/.",
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Incident", incidentSchema);

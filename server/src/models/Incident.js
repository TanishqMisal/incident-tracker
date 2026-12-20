const mongoose = require("mongoose");

const updateSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ["Investigating", "Identified", "Monitoring", "Resolved"],
    required: true,
    default: "Investigating",
  },
  message: {
    type: String,
    required: [true, "Update message is required"],
    trim: true,
    maxlength: 500,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    service: {
      type: String,
      required: [true, "Service name is required"],
      enum: [
        "API Gateway",
        "Authentication",
        "Database",
        "Payment Service",
        "Frontend",
        "Other",
      ],
    },
    severity: {
      type: String,
      required: true,
      enum: ["Critical", "Major", "Minor"],
      default: "Minor",
    },
    status: {
      type: String,
      required: true,
      enum: ["Investigating", "Identified", "Monitoring", "Resolved"],
      default: "Investigating",
    },
    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
    },
    updates: [updateSchema],
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Incident", incidentSchema);

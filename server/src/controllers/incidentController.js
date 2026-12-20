const Incident = require("../models/Incident");

// Get all incidents
const getIncidents = async (req, res, next) => {
  try {
    const incidents = await Incident.find().sort({ createdAt: -1 });
    res.status(200).json(incidents);
  } catch (error) {
    next(error);
  }
};

// Get a particular incident API by ID
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// Post a new incident
const createIncident = async (req, res, next) => {
  try {
    const { title, service, severity, description } = req.body;

    const incident = await Incident.create({
      title,
      service,
      severity,
      description,
      updates: [
        {
          status: "Investigating",
          message: "Incident created and under investigation",
        },
      ],
    });

    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// Patch - to update an incident
const updateIncident = async (req, res, next) => {
  try {
    const { status, severity, updateMessage } = req.body;
    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (severity) incident.severity = severity;
    if (status) {
      incident.status = status;
      incident.resolvedAt = status === "Resolved" ? new Date() : null;
    }
    if (updateMessage) {
      incident.updates.push({
        status: incident.status,
        message: updateMessage,
      });
    }

    const updated = await incident.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// Delete - to delete an incident
const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    res.json({ message: "Incident deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};

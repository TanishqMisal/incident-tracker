const express = require('express');
const router  = express.Router();
const {
    getIncidents,
    getIncidentById,
    createIncident,
    updateIncident 
} = require('../controllers/incidentController');

router.route('/').get(getIncidents).post(createIncident);
router.route('/:id').get(getIncidentById).patch(updateIncident);

module.exports = router;
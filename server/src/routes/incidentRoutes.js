const express = require('express');
const router  = express.Router();
const {
    getIncidents,
    getIncidentStats,
    getIncidentById,
    createIncident,
    updateIncident 
} = require('../controllers/incidentController');

router.route('/').get(getIncidents).post(createIncident);
router.get('/stats', getIncidentStats);
router.route('/:id').get(getIncidentById).patch(updateIncident);

module.exports = router;
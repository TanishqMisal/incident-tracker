const express = require('express');
const router  = express.Router();
const {
    getIncidents,
    getIncidentStats,
    getIncidentById,
    createIncident,
    deleteIncident,
    updateIncident 
} = require('../controllers/incidentController');

router.route('/').get(getIncidents).post(createIncident);
router.get('/stats', getIncidentStats);
router.route('/:id').get(getIncidentById).patch(updateIncident).delete(deleteIncident);

module.exports = router;
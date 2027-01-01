const express = require('express');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const validateApplication = require('../middleware/validateApplication');

const router = express.Router();

router.get('/', getApplications);
router.get('/:id', getApplicationById);
router.post('/', validateApplication(true), createApplication);
router.put('/:id', validateApplication(false), updateApplication);
router.delete('/:id', deleteApplication);

module.exports = router;

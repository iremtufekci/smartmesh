const express = require('express');
const router = express.Router();
const apiRequestLogController = require('../controllers/api_request_log_controller');

router.get('/', apiRequestLogController.getApiRequestLogs);

module.exports = router;
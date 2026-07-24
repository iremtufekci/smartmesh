const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issue_controller');

router.get('/', issueController.getAllIssues);
router.get('/:id', issueController.getIssueById);
router.post('/', issueController.createIssue);

router.post('/:id/assign', issueController.assignIssueToWorker);

router.put('/:id', issueController.updateIssue);
router.delete('/:id', issueController.deleteIssue);

module.exports = router;
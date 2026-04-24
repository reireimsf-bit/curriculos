const express = require('express');
const router = express.Router();
const resumeController = require('../controllers/resumeController');

router.get('/', resumeController.getAllResumes);
router.post('/', resumeController.validateResume, resumeController.createResume);
router.get('/:id', resumeController.getResume);
router.put('/:id', resumeController.validateResume, resumeController.updateResume);
router.patch('/:id', resumeController.validateResume, resumeController.updateResume);
router.delete('/:id', resumeController.deleteResume);

module.exports = router;

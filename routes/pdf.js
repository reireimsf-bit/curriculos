const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');

router.get('/:id/pdf', pdfController.downloadPdf);
router.get('/:id/preview', pdfController.previewPdf);

module.exports = router;

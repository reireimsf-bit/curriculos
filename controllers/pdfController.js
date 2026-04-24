const PdfService = require('../services/pdfService');
const Resume = require('../models/Resume');

exports.downloadPdf = async (req, res) => {
    try {
        const resumeId = req.params.id;
        
        // Verify resume exists
        const resume = await Resume.getById(resumeId);
        if (!resume) {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }

        // Generate PDF Buffer
        const pdfBuffer = await PdfService.generatePdf(resumeId);

        // Sanitize filename
        const filename = (resume.name || 'Curriculo').replace(/[^a-z0-9]/gi, '_').toLowerCase();

        // Set Headers for Download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}_cv.pdf`);
        res.setHeader('Content-Length', pdfBuffer.length);
        
        // Send Buffer
        res.end(pdfBuffer);

    } catch (error) {
        console.error('PDF Generation Error:', error);
        if (error.message === 'Resume not found') {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }
        res.status(500).json({ error: 'Erro ao gerar o PDF', details: error.message });
    }
};

exports.previewPdf = async (req, res) => {
    try {
        const resumeId = req.params.id;
        const resume = await Resume.getById(resumeId);
        if (!resume) {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }
        
        const path = require('path');
        const fs = require('fs/promises');
        const templatePath = path.join(__dirname, '..', 'templates', 'resume.html');
        let htmlContent = await fs.readFile(templatePath, 'utf8');
        
        htmlContent = PdfService.injectData(htmlContent, resume);
        
        res.send(htmlContent);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao gerar preview', details: error.message });
    }
}

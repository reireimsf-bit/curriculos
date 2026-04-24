const puppeteer = require('puppeteer');
const fs = require('fs/promises');
const path = require('path');
const Resume = require('../models/Resume');

class PdfService {
    static async generatePdf(resumeId) {
        const resume = await Resume.getById(resumeId);
        if (!resume) {
            throw new Error('Resume not found');
        }

        // Load HTML template
        const templatePath = path.join(__dirname, '..', 'templates', 'resume.html');
        let htmlContent = await fs.readFile(templatePath, 'utf8');

        // Replace template variables
        htmlContent = this.injectData(htmlContent, resume);

        // Launch puppeteer
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
        
        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '15mm',
                right: '15mm',
                bottom: '15mm',
                left: '15mm'
            }
        });

        await browser.close();
        
        return pdfBuffer;
    }

    static injectData(html, data) {
        let injected = html;
        
        // Basic Info
        injected = injected.replace(/\{\{NAME\}\}/g, data.name || '');
        injected = injected.replace(/\{\{EMAIL\}\}/g, data.email || '');
        injected = injected.replace(/\{\{PHONE\}\}/g, data.phone || '');
        injected = injected.replace(/\{\{LOCATION\}\}/g, data.location || '');
        
        if (data.linkedin) {
            injected = injected.replace(/\{\{LINKEDIN\}\}/g, `<div class="contact-item"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg> ${data.linkedin}</div>`);
        } else {
            injected = injected.replace(/\{\{LINKEDIN\}\}/g, '');
        }

        // Objective
        if (data.objective) {
            injected = injected.replace(/\{\{OBJECTIVE_SECTION\}\}/g, `
                <div class="section">
                    <div class="section-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
                    </div>
                    <div class="section-content">
                        <h2 class="section-title">Perfil Profissional</h2>
                        <p class="objective-text">${data.objective.replace(/\\n/g, '<br>')}</p>
                    </div>
                </div>
            `);
        } else {
            injected = injected.replace(/\{\{OBJECTIVE_SECTION\}\}/g, '');
        }

        // Experience
        if (data.experience && data.experience.length > 0) {
            let expHtml = '<div class="section"><div class="section-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg></div><div class="section-content"><h2 class="section-title">Experiência Profissional</h2><div class="timeline">';
            data.experience.forEach(exp => {
                expHtml += `
                    <div class="item">
                        <div class="timeline-dot"></div>
                        <div class="item-header">
                            <span class="item-title">${exp.position}</span>
                            <span class="item-date">${exp.startDate} - ${exp.endDate}</span>
                        </div>
                        <div class="item-subtitle">${exp.company}</div>
                        <p class="item-desc">${exp.description ? exp.description.replace(/\\n/g, '<br>') : ''}</p>
                    </div>
                `;
            });
            expHtml += '</div></div></div>';
            injected = injected.replace(/\{\{EXPERIENCE_SECTION\}\}/g, expHtml);
        } else {
            injected = injected.replace(/\{\{EXPERIENCE_SECTION\}\}/g, '');
        }

        // Education
        if (data.education && data.education.length > 0) {
            let eduHtml = '<div class="section"><div class="section-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg></div><div class="section-content"><h2 class="section-title">Formação Acadêmica</h2><div class="timeline">';
            data.education.forEach(edu => {
                eduHtml += `
                    <div class="item">
                        <div class="timeline-dot"></div>
                        <div class="item-header">
                            <span class="item-title">${edu.course}</span>
                            <span class="item-date">${edu.startYear} - ${edu.endYear}</span>
                        </div>
                        <div class="item-subtitle">${edu.institution}</div>
                    </div>
                `;
            });
            eduHtml += '</div></div></div>';
            injected = injected.replace(/\{\{EDUCATION_SECTION\}\}/g, eduHtml);
        } else {
            injected = injected.replace(/\{\{EDUCATION_SECTION\}\}/g, '');
        }

        // Skills
        if (data.skills && data.skills.length > 0) {
            let skillsHtml = '<div class="section"><div class="section-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></div><div class="section-content"><h2 class="section-title">Habilidades & Competências</h2><div class="skills-container">';
            data.skills.forEach(skill => {
                skillsHtml += `<span class="skill-pill">${skill}</span>`;
            });
            skillsHtml += '</div></div></div>';
            injected = injected.replace(/\{\{SKILLS_SECTION\}\}/g, skillsHtml);
        } else {
            injected = injected.replace(/\{\{SKILLS_SECTION\}\}/g, '');
        }

        return injected;
    }
}

module.exports = PdfService;

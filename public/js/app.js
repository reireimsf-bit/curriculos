const API_URL = '/api/resumes';

// State
let currentResumeId = null;
let skillsList = [];
let saveTimeout = null;

// DOM Elements
const form = document.getElementById('resume-form');
const iframe = document.getElementById('preview-iframe');
const statusDiv = document.getElementById('form-status');
const btnNew = document.getElementById('btn-new');
const btnList = document.getElementById('btn-list');
const btnDownload = document.getElementById('btn-download');

const expContainer = document.getElementById('experience-container');
const eduContainer = document.getElementById('education-container');
const btnAddExp = document.getElementById('btn-add-experience');
const btnAddEdu = document.getElementById('btn-add-education');

const skillInput = document.getElementById('skill-input');
const skillsContainer = document.getElementById('skills-tags-container');
const skillsError = document.getElementById('skills-error');

const modal = document.getElementById('list-modal');
const modalClose = document.querySelector('.close-modal');
const resumeList = document.getElementById('resume-list');

// Init
document.addEventListener('DOMContentLoaded', () => {
    initDynamicFields();
    initSkillsInput();
    setupEventListeners();
    
    // Add first empty sections
    addExperience();
    addEducation();
});

// Event Listeners
function setupEventListeners() {
    // Form changes (Autosave)
    form.addEventListener('input', () => {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(saveResume, 1000);
    });

    // Mobile Nav
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            navBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
            
            e.target.classList.add('active');
            document.getElementById(e.target.dataset.target).classList.add('active');
        });
    });

    // Top Actions
    btnNew.addEventListener('click', () => {
        currentResumeId = null;
        form.reset();
        expContainer.innerHTML = '';
        eduContainer.innerHTML = '';
        skillsList = [];
        renderSkills();
        addExperience();
        addEducation();
        iframe.srcdoc = '';
        showStatus('');
    });

    btnList.addEventListener('click', loadResumeList);
    modalClose.addEventListener('click', () => modal.classList.remove('active'));
    
    // Download
    btnDownload.addEventListener('click', downloadPdf);
}

// Dynamic Fields
function initDynamicFields() {
    btnAddExp.addEventListener('click', addExperience);
    btnAddEdu.addEventListener('click', addEducation);
}

function addExperience(data = null) {
    const tpl = document.getElementById('tpl-experience').content.cloneNode(true);
    const item = tpl.querySelector('.experience-item');
    
    if (data) {
        item.querySelector('.exp-company').value = data.company || '';
        item.querySelector('.exp-position').value = data.position || '';
        item.querySelector('.exp-start').value = data.startDate || '';
        item.querySelector('.exp-end').value = data.endDate || '';
        item.querySelector('.exp-desc').value = data.description || '';
    }

    item.querySelector('.btn-remove').addEventListener('click', () => {
        item.remove();
        saveResume();
    });

    expContainer.appendChild(item);
}

function addEducation(data = null) {
    const tpl = document.getElementById('tpl-education').content.cloneNode(true);
    const item = tpl.querySelector('.education-item');
    
    if (data) {
        item.querySelector('.edu-course').value = data.course || '';
        item.querySelector('.edu-institution').value = data.institution || '';
        item.querySelector('.edu-start').value = data.startYear || '';
        item.querySelector('.edu-end').value = data.endYear || '';
    }

    item.querySelector('.btn-remove').addEventListener('click', () => {
        item.remove();
        saveResume();
    });

    eduContainer.appendChild(item);
}

// Skills Logic
function initSkillsInput() {
    skillInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = skillInput.value.trim().replace(/^,|,$/g, '');
            if (val && !skillsList.includes(val)) {
                skillsList.push(val);
                renderSkills();
                skillInput.value = '';
                saveResume();
            }
        }
    });
}

function renderSkills() {
    skillsContainer.innerHTML = '';
    skillsList.forEach((skill, index) => {
        const tag = document.createElement('div');
        tag.className = 'skill-tag';
        tag.innerHTML = `
            ${skill}
            <button type="button" onclick="removeSkill(${index})">&times;</button>
        `;
        skillsContainer.appendChild(tag);
    });
    skillsError.style.display = skillsList.length === 0 ? 'block' : 'none';
}

window.removeSkill = function(index) {
    skillsList.splice(index, 1);
    renderSkills();
    saveResume();
};

// Data Gathering
function getFormData() {
    const data = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        location: document.getElementById('location').value,
        linkedin: document.getElementById('linkedin').value,
        objective: document.getElementById('objective').value,
        skills: skillsList,
        experience: [],
        education: []
    };

    document.querySelectorAll('.experience-item').forEach(item => {
        const exp = {
            company: item.querySelector('.exp-company').value,
            position: item.querySelector('.exp-position').value,
            startDate: item.querySelector('.exp-start').value,
            endDate: item.querySelector('.exp-end').value,
            description: item.querySelector('.exp-desc').value
        };
        if (exp.company || exp.position) data.experience.push(exp);
    });

    document.querySelectorAll('.education-item').forEach(item => {
        const edu = {
            course: item.querySelector('.edu-course').value,
            institution: item.querySelector('.edu-institution').value,
            startYear: item.querySelector('.edu-start').value,
            endYear: item.querySelector('.edu-end').value
        };
        if (edu.course || edu.institution) data.education.push(edu);
    });

    return data;
}

// API Calls
async function saveResume() {
    if (!form.checkValidity() || skillsList.length === 0) {
        showStatus('Preencha os campos obrigatórios.', 'error');
        return;
    }

    showStatus('Salvando...', '');
    const data = getFormData();
    
    try {
        const url = currentResumeId ? `${API_URL}/${currentResumeId}` : API_URL;
        const method = currentResumeId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.errors ? errData.errors[0].msg : 'Erro ao salvar');
        }

        const savedData = await res.json();
        currentResumeId = savedData.id;
        showStatus('Salvo automático!', 'success');
        updatePreview();
    } catch (error) {
        showStatus(error.message, 'error');
    }
}

async function updatePreview() {
    if (!currentResumeId) return;
    try {
        const res = await fetch(`${API_URL}/${currentResumeId}/preview`);
        const html = await res.text();
        iframe.srcdoc = html;
    } catch (error) {
        console.error('Preview error', error);
    }
}

async function loadResumeList() {
    try {
        const res = await fetch(API_URL);
        const list = await res.json();
        
        resumeList.innerHTML = '';
        if (list.length === 0) {
            resumeList.innerHTML = '<p style="color: #94a3b8;">Nenhum currículo salvo.</p>';
        } else {
            list.forEach(item => {
                const date = new Date(item.updatedAt).toLocaleDateString('pt-BR');
                const card = document.createElement('div');
                card.className = 'resume-card';
                card.innerHTML = `
                    <div class="resume-info">
                        <h3>${item.name || 'Sem Nome'}</h3>
                        <p>Atualizado em ${date}</p>
                    </div>
                    <div class="resume-actions">
                        <button class="btn btn-outline" onclick="loadResume('${item.id}')">Editar</button>
                        <button class="btn btn-outline" onclick="deleteResume('${item.id}')" style="color: #ef4444; border-color: #ef4444;">Excluir</button>
                    </div>
                `;
                resumeList.appendChild(card);
            });
        }
        modal.classList.add('active');
    } catch (error) {
        alert('Erro ao carregar currículos');
    }
}

window.loadResume = async function(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        const data = await res.json();
        
        currentResumeId = data.id;
        
        document.getElementById('name').value = data.name || '';
        document.getElementById('email').value = data.email || '';
        document.getElementById('phone').value = data.phone || '';
        document.getElementById('location').value = data.location || '';
        document.getElementById('linkedin').value = data.linkedin || '';
        document.getElementById('objective').value = data.objective || '';
        
        skillsList = data.skills || [];
        renderSkills();

        expContainer.innerHTML = '';
        if (data.experience && data.experience.length > 0) {
            data.experience.forEach(exp => addExperience(exp));
        } else {
            addExperience();
        }

        eduContainer.innerHTML = '';
        if (data.education && data.education.length > 0) {
            data.education.forEach(edu => addEducation(edu));
        } else {
            addEducation();
        }

        modal.classList.remove('active');
        updatePreview();
        showStatus('Currículo carregado.', 'success');
        
        // Em mobile, voltar para tab form
        document.querySelector('[data-target="form-panel"]').click();

    } catch (error) {
        alert('Erro ao carregar currículo');
    }
};

window.deleteResume = async function(id) {
    if (!confirm('Deseja realmente excluir este currículo?')) return;
    
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (currentResumeId === id) {
            btnNew.click();
        }
        loadResumeList();
    } catch (error) {
        alert('Erro ao excluir');
    }
};

async function downloadPdf() {
    if (!currentResumeId) {
        alert('Salve o currículo primeiro para gerar o PDF.');
        return;
    }

    btnDownload.classList.add('loading');
    btnDownload.disabled = true;

    try {
        const res = await fetch(`${API_URL}/${currentResumeId}/pdf`);
        if (!res.ok) throw new Error('Erro ao gerar PDF');
        
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // Get name for file
        const name = document.getElementById('name').value || 'curriculo';
        a.download = `${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_cv.pdf`;
        
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        alert(error.message);
    } finally {
        btnDownload.classList.remove('loading');
        btnDownload.disabled = false;
    }
}

// UI Helpers
function showStatus(msg, type = '') {
    statusDiv.textContent = msg;
    statusDiv.className = `form-status ${type}`;
    if (type === 'success') {
        setTimeout(() => {
            statusDiv.className = 'form-status';
        }, 3000);
    }
}

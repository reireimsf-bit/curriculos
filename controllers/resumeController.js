const { validationResult, body } = require('express-validator');
const Resume = require('../models/Resume');

// Validation rules
exports.validateResume = [
    body('name').trim().notEmpty().withMessage('Nome completo é obrigatório.'),
    body('email').trim().isEmail().withMessage('Email inválido.'),
    body('phone').trim().notEmpty().withMessage('Telefone é obrigatório.'),
    body('location').trim().notEmpty().withMessage('Cidade/Estado é obrigatório.'),
    body('skills').isArray({ min: 1 }).withMessage('Pelo menos uma habilidade deve ser informada.'),
    body('education').optional().isArray(),
    body('experience').optional().isArray()
];

// Controller Actions
exports.getAllResumes = async (req, res) => {
    try {
        const resumes = await Resume.getAll();
        // Sort by updatedAt descending
        resumes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        res.json(resumes);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar currículos', details: error.message });
    }
};

exports.getResume = async (req, res) => {
    try {
        const resume = await Resume.getById(req.params.id);
        if (!resume) {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }
        res.json(resume);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar currículo', details: error.message });
    }
};

exports.createResume = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
    }

    try {
        const newResume = await Resume.create(req.body);
        res.status(201).json(newResume);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar currículo', details: error.message });
    }
};

exports.updateResume = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
    }

    try {
        const updatedResume = await Resume.update(req.params.id, req.body);
        if (!updatedResume) {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }
        res.json(updatedResume);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar currículo', details: error.message });
    }
};

exports.deleteResume = async (req, res) => {
    try {
        const success = await Resume.delete(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Currículo não encontrado' });
        }
        res.json({ message: 'Currículo excluído com sucesso' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao excluir currículo', details: error.message });
    }
};

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs/promises');
require('dotenv').config();

const resumeRoutes = require('./routes/resume');
const pdfRoutes = require('./routes/pdf');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure storage directory and file exist
const ensureStorageExists = async () => {
    const storageDir = path.join(__dirname, 'storage');
    const storageFile = path.join(storageDir, 'resumes.json');
    
    try {
        await fs.access(storageDir);
    } catch (error) {
        await fs.mkdir(storageDir, { recursive: true });
    }
    
    try {
        await fs.access(storageFile);
    } catch (error) {
        await fs.writeFile(storageFile, JSON.stringify([]));
    }
};
ensureStorageExists();

// API Routes
app.use('/api/resumes', resumeRoutes);
app.use('/api/resumes', pdfRoutes);

// Catch-all route to serve the SPA
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

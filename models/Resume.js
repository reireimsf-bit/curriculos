const fs = require('fs/promises');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const storageFile = path.join(__dirname, '..', 'storage', 'resumes.json');

class Resume {
    static async getAll() {
        try {
            const data = await fs.readFile(storageFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') {
                return [];
            }
            throw error;
        }
    }

    static async getById(id) {
        const resumes = await this.getAll();
        return resumes.find(r => r.id === id);
    }

    static async create(data) {
        const resumes = await this.getAll();
        const newResume = {
            id: uuidv4(),
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        resumes.push(newResume);
        await fs.writeFile(storageFile, JSON.stringify(resumes, null, 2));
        return newResume;
    }

    static async update(id, data) {
        const resumes = await this.getAll();
        const index = resumes.findIndex(r => r.id === id);
        
        if (index === -1) {
            return null;
        }

        const updatedResume = {
            ...resumes[index],
            ...data,
            id, // prevent overwriting ID
            updatedAt: new Date().toISOString()
        };
        
        resumes[index] = updatedResume;
        await fs.writeFile(storageFile, JSON.stringify(resumes, null, 2));
        return updatedResume;
    }

    static async delete(id) {
        let resumes = await this.getAll();
        const initialLength = resumes.length;
        resumes = resumes.filter(r => r.id !== id);
        
        if (resumes.length === initialLength) {
            return false;
        }

        await fs.writeFile(storageFile, JSON.stringify(resumes, null, 2));
        return true;
    }
}

module.exports = Resume;

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'public', 'students.json');

app.use(cors());
app.use(express.json());

// Helper to read data
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) {
        return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data || '[]');
};

// Helper to write data
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// Get all students
app.get('/api/students', (req, res) => {
    try {
        const students = readData();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// Create new student
app.post('/api/students', (req, res) => {
    try {
        const newStudent = req.body;
        const students = readData();

        // Basic duplicate check (though frontend usually handles this too)
        // Duplicate check
        if (students.some(s => s.username.toLowerCase() === newStudent.username.toLowerCase())) {
            return res.status(409).json({ error: 'Username already exists' });
        }
        if (students.some(s => s.email.toLowerCase() === newStudent.email.toLowerCase())) {
            return res.status(409).json({ error: 'Email already exists' });
        }
        if (newStudent.phone && students.some(s => s.phone === newStudent.phone)) {
            return res.status(409).json({ error: 'Phone number already exists' });
        }

        students.push(newStudent);
        writeData(students);
        res.status(201).json(newStudent);
    } catch (error) {
        res.status(500).json({ error: 'Failed to save student' });
    }
});

// Update student
app.put('/api/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const students = readData();
        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Merge updates
        students[index] = { ...students[index], ...updates };
        writeData(students);
        res.json(students[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update student' });
    }
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        let students = readData();
        const initialLength = students.length;
        students = students.filter(s => s.id !== id);

        if (students.length === initialLength) {
            return res.status(404).json({ error: 'Student not found' });
        }

        writeData(students);
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete student' });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

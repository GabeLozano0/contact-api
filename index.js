const express = require('express');
const Database =  require('better-sqlite3');

const app = express();
const db = new Database('contacts.db');

app.use(express.json());

//create the contacts table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT
        )
    `);

// Get all contacts
app.get('/contacts', (req, res) => {
    const contacts = db.prepare('SELECT * FROM contacts').all();
    res.json(contacts);
});

// Add a new contact
app.post('/contacts', (req, res) => {
    const{name, phone, email } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Name is required' });
    }
    const stmt = db.prepare('INSERT INTO contacts (name, phone, email) VALUES (?, ?, ?)');
    const result = stmt.run(name, phone, email);
    res.status(201).json({ id: result.lastInsertRowid, name, phone, email});
});

// Delete a contact
app.delete('/contacts/:id', (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM contacts where id = ?');
    const result = stmt.run(id);
    if (result.changes === 0) {
        return res.status(404).json({ error: 'Contact not found'});
    }
    res.json({ message: `Contact ${id} deleted.` });
});

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});


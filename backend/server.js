require('dotenv').config();

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());

app.use(express.json());

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL', err);
        return;
    }
    console.log('MySQL is connected !!!!');
});

app.get('/api/todos1', (req, res) => {
    connection.query('select * from todos1', (error, results) => {
        if (error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(200).json(results);
        }
    });
});

app.post('/api/todos1', (req, res) => {
    const { title, description } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    connection.query('insert into todos1 (title,description) values (?,?)', [title, description], (error, results) => {
        if (error) {
            res.status(500).json({ error: error.message });
        }
        else {
            res.status(201).json({
                id: results.insertId,
                title,
                description,
                completed: false
            });
        }
    }
    );
});

app.delete('/api/todos1/:id', (req, res) => {
    const id = req.params.id;

    connection.query('DELETE FROM todos1 WHERE id=?', [id],
        (error, results) => {
            if (error) {
                res.status(500).json({ error: error.message });
            }
            else {
                res.status(200).json({ message: 'Todo deleted successfully' });
            }
        }
    );
})

app.put('/api/todos1/:id', (req, res) => {
    const id = req.params.id;
    const { title, description, completed } = req.body;

    connection.query('UPDATE todos1 SET title=?, description=?, completed=? WHERE id=?', [title, description, completed, id],
        (error, results) => {
            if (error) {
                res.status(500).json({ error: error.message });
            }
            else {
                res.status(200).json({ message: 'Todos updated successfully' });
            }
        }
    );
})
app.listen(5000, () => {
    console.log('Server running on http://localhost:5000');
});
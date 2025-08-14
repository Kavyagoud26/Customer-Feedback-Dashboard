const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./config/database');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key';

app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// Login route
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query('SELECT * FROM "user" WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get feedback
app.get('/api/feedback', authenticateToken, async (req, res) => {
  try {
    const { category, status } = req.query;
    let query = 'SELECT * FROM feedback';
    const params = [];
    
    if (category || status) {
      query += ' WHERE';
      if (category) {
        params.push(category);
        query += ` category = $${params.length}`;
      }
      if (status) {
        if (category) query += ' AND';
        params.push(status);
        query += ` status = $${params.length}`;
      }
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create feedback
app.post('/api/feedback', async (req, res) => {
  try {
    const { title, description, category, customer_email, customer_phone } = req.body;
    
    const result = await pool.query(
      'INSERT INTO feedback (title, description, category, customer_email, customer_phone) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, description, category, customer_email, customer_phone]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update feedback
app.put('/api/feedback/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, status, customer_email, customer_phone } = req.body;
    
    const result = await pool.query(
      'UPDATE feedback SET title = $1, description = $2, category = $3, status = $4, customer_email = $5, customer_phone = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
      [title, description, category, status, customer_email, customer_phone, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete feedback
app.delete('/api/feedback/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM feedback WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    console.error('Delete feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
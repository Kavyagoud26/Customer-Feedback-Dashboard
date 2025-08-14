const express = require('express');
const pool = require('../config/database');
const logger = require('../utils/logger');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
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
    logger.error('Get feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, category, customer_email, customer_phone } = req.body;
    
    const result = await pool.query(
      'INSERT INTO feedback (title, description, category, customer_email, customer_phone) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, description, category, customer_email, customer_phone]
    );
    
    logger.info(`New feedback created: ${title}`);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Create feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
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
    
    logger.info(`Feedback updated: ${id}`);
    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Update feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM feedback WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    
    logger.info(`Feedback deleted: ${id}`);
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    logger.error('Delete feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
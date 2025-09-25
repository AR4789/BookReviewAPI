const express = require('express');
const router = express.Router();
const { Op, fn, col, where, Sequelize } = require('sequelize');
const { Book, sequelize } = require('../models');

// GET /search?q=term&page=1&limit=10
router.get('/', async (req, res) => {
  try{
    const q = (req.query.q || '').trim();
    if(!q) return res.status(400).json({ error: 'q (query) parameter required' });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Case-insensitive partial match for SQLite: use lower()
    const whereClause = {
      [Op.or]: [
        Sequelize.where(Sequelize.fn('lower', Sequelize.col('title')), { [Op.like]: `%${q.toLowerCase()}%` }),
        Sequelize.where(Sequelize.fn('lower', Sequelize.col('author')), { [Op.like]: `%${q.toLowerCase()}%` })
      ]
    };

    const { count, rows } = await Book.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return res.json({ total: count, page, pages: Math.ceil(count / limit), data: rows });
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

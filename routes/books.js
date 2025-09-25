const express = require('express');
const router = express.Router();
const { Op, fn, col } = require('sequelize');
const { Book, Review } = require('../models');
const auth = require('../middleware/auth');

// Create a book (auth required)
router.post('/', auth, async (req, res) => {
  try{
    const { title, author, genre, description, publishedDate } = req.body;
    if(!title || !author) return res.status(400).json({ error: 'title and author required' });
    const book = await Book.create({ title, author, genre, description, publishedDate });
    return res.status(201).json(book);
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Get all books with pagination and filters
router.get('/', async (req, res) => {
  try{
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const where = {};
    if(req.query.author) where.author = req.query.author;
    if(req.query.genre) where.genre = req.query.genre;

    const { count, rows } = await Book.findAndCountAll({
      where,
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

// Get book details by ID + average rating + reviews (paginated)
router.get('/:id', async (req, res) => {
  try{
    const bookId = req.params.id;
    const book = await Book.findByPk(bookId);
    if(!book) return res.status(404).json({ error: 'Book not found' });

    // average rating
    const ratings = await Review.findAll({ where: { bookId }, attributes: [[fn('AVG', col('rating')), 'avgRating'], [fn('COUNT', col('id')), 'count']] });
    const avgRating = ratings && ratings[0] ? parseFloat(parseFloat(ratings[0].get('avgRating') || 0).toFixed(2)) : 0;
    const reviewsCount = ratings && ratings[0] ? parseInt(ratings[0].get('count') || 0) : 0;

    // reviews pagination
    const reviewsPage = parseInt(req.query.reviewsPage) || 1;
    const reviewsLimit = parseInt(req.query.reviewsLimit) || 5;
    const rOffset = (reviewsPage - 1) * reviewsLimit;

    const { count, rows } = await Review.findAndCountAll({
      where: { bookId },
      limit: reviewsLimit,
      offset: rOffset,
      order: [['createdAt', 'DESC']],
      include: [ 'User' ]
    });

    return res.json({
      book,
      averageRating: avgRating || 0,
      reviewsCount,
      reviews: rows,
      reviewsPage,
      reviewsPages: Math.ceil(count / reviewsLimit)
    });
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Submit a review (auth required) - one review per user per book
router.post('/:id/reviews', auth, async (req, res) => {
  try{
    const bookId = req.params.id;
    const { rating, comment } = req.body;
    const userId = req.user.id;
    if(!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'rating must be integer 1-5' });

    // check book exists
    const book = await Book.findByPk(bookId);
    if(!book) return res.status(404).json({ error: 'Book not found' });

    // check existing review by same user
    const existing = await Review.findOne({ where: { bookId, userId } });
    if(existing) return res.status(400).json({ error: 'You have already reviewed this book' });

    const review = await Review.create({ rating, comment, userId, bookId });
    return res.status(201).json(review);
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

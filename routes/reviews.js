const express = require('express');
const router = express.Router();
const { Review } = require('../models');
const auth = require('../middleware/auth');

// Update your review
router.put('/:id', auth, async (req, res) => {
  try{
    const id = req.params.id;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const review = await Review.findByPk(id);
    if(!review) return res.status(404).json({ error: 'Review not found' });
    if(review.userId !== userId) return res.status(403).json({ error: 'Not allowed' });

    if(rating !== undefined){
      if(rating < 1 || rating > 5) return res.status(400).json({ error: 'rating must be 1-5' });
      review.rating = rating;
    }
    if(comment !== undefined) review.comment = comment;

    await review.save();
    return res.json(review);
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Delete your review
router.delete('/:id', auth, async (req, res) => {
  try{
    const id = req.params.id;
    const userId = req.user.id;

    const review = await Review.findByPk(id);
    if(!review) return res.status(404).json({ error: 'Review not found' });
    if(review.userId !== userId) return res.status(403).json({ error: 'Not allowed' });

    await review.destroy();
    return res.json({ ok: true });
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

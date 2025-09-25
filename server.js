require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Load models and routes
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const booksRoutes = require('./routes/books');
const reviewsRoutes = require('./routes/reviews');
const searchRoutes = require('./routes/search');

app.use('/', authRoutes); // contains /signup and /login
app.use('/books', booksRoutes);
app.use('/reviews', reviewsRoutes);
app.use('/search', searchRoutes);

app.get('/', (req, res) => res.json({ok:true, msg:'Book Review API'}));

async function start(){
  await sequelize.sync();
  app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
}

start();

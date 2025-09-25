// Simple seeding script to create a demo user, some books and reviews.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, Book, Review } = require('./models');

async function seed(){
  await sequelize.sync({ force: true });
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await User.create({ username: 'demo', email: 'demo@example.com', passwordHash });

  const books = await Promise.all([
    Book.create({ title: 'The Pragmatic Programmer', author: 'Andrew Hunt', genre: 'Programming', description: 'Classic programming book.' }),
    Book.create({ title: 'Clean Code', author: 'Robert C. Martin', genre: 'Programming', description: 'Standards for writing good code.' }),
    Book.create({ title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', description: 'A fantasy classic.' })
  ]);

  await Review.create({ rating: 5, comment: 'Excellent!', userId: user.id, bookId: books[0].id });
  await Review.create({ rating: 4, comment: 'Very good', userId: user.id, bookId: books[1].id });

  console.log('Seed complete. Demo user: demo@example.com / password123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });

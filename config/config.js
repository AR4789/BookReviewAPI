require('dotenv').config();

module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'change_this_secret',
  dbStorage: process.env.DB_STORAGE || 'database.sqlite'
};

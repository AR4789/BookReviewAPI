const { Sequelize, DataTypes } = require('sequelize');
const { dbStorage } = require('../config/config');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.resolve(process.cwd(), dbStorage),
  logging: false
});

const User = require('./user')(sequelize, DataTypes);
const Book = require('./book')(sequelize, DataTypes);
const Review = require('./review')(sequelize, DataTypes);

// Associations
User.hasMany(Review, { foreignKey: 'userId', onDelete: 'CASCADE' });
Book.hasMany(Review, { foreignKey: 'bookId', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'userId' });
Review.belongsTo(Book, { foreignKey: 'bookId' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Book,
  Review
};

// models/index.js (CORRECTED)

const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../db/connection");

const User = require("./User")(sequelize, DataTypes);
const Rating = require("./Rating")(sequelize, DataTypes);
const Store = require("./Store")(sequelize, DataTypes);

// --- Associations ---

// 1. User <-> Rating (Normal User submits ratings)
// This creates the 'userId' foreign key in the Rating table.
User.hasMany(Rating, { foreignKey: 'userId', as: 'submittedRatings' });
Rating.belongsTo(User, { foreignKey: 'userId', as: 'rater' }); // Added 'as' alias for clarity

// 2. Store <-> Rating (A store receives many ratings)
// This creates the 'storeId' foreign key in the Rating table.
Store.hasMany(Rating, { foreignKey: 'storeId', as: 'ratings' });
Rating.belongsTo(Store, { foreignKey: 'storeId', as: 'ratedStore' }); // Added 'as' alias for clarity

// 3. Store <-> User (Store Owner)
// This creates the 'ownerId' foreign key in the Store table.
User.hasOne(Store, { foreignKey: 'ownerId', as: 'ownedStore' });
Store.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// IMPORTANT FIX: Remove the following line. It was creating a redundant, unaliased 'StoreId' column 
// and was the root cause of the Duplicate column name 'userId' (and potentially others).
// DO NOT include: Rating.belongsTo(Store); 

sequelize.sync({ alter: true })
  .then(() => console.log("Models synced to database"))
  .catch(err => {
    // Log the error detail for better debugging, even if it syncs
    console.error("Sync error:", err.name, err.original ? err.original.sqlMessage : err.message);
  });

module.exports = {
  sequelize,
  User,
  Rating,
  Store // Include Store model for completeness
};
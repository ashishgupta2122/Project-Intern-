const { Sequelize } = require('sequelize');
require('dotenv').config(); // Load .env

const dialect = process.env.DB_DIALECT || 'postgres';

// Initialize Sequelize
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : dialect === 'postgres' ? 5432 : 3306,
        dialect,
        logging: false,
        define: {
            timestamps: true,
        },
    }
);

// Optional: Debug password type
console.log("Connecting to DB with password type:", typeof process.env.DB_PASS);

// Import models
const User = require('../models/User')(sequelize);
const Store = require('../models/Store')(sequelize);
const Rating = require('../models/Rating')(sequelize);

// Define associations
User.hasMany(Rating, { foreignKey: 'userId', onDelete: 'CASCADE' });
Rating.belongsTo(User, { foreignKey: 'userId' });

Store.hasMany(Rating, { foreignKey: 'storeId', onDelete: 'CASCADE' });
Rating.belongsTo(Store, { foreignKey: 'storeId' });

User.hasOne(Store, { foreignKey: 'ownerId' });
Store.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });

// Export for use in server
module.exports = { sequelize, User, Store, Rating };

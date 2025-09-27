const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Store = sequelize.define('Store', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(200), allowNull: false },
        email: { type: DataTypes.STRING, allowNull: true, validate: { isEmail: true } },
        address: { type: DataTypes.STRING(400) },
        ownerId: { type: DataTypes.INTEGER, allowNull: true },
    }, {
        tableName: 'stores'
    });

    // Virtual field for average rating - computed in controller

    return Store;
};

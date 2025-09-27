const { Store, Rating, User } = require('../config/db');
const { Op } = require('sequelize');
const { pagingAndSorting } = require('../utils/pagination');

exports.createStore = async (req, res, next) => {
    try {
        const { name, email, address, ownerId } = req.body;
        const store = await Store.create({ name, email, address, ownerId });
        res.status(201).json({ store });
    } catch (err) { next(err); }
};

exports.listStores = async (req, res, next) => {
    try {
        const { page, size, sortBy, order, filter, q } = req.query;
        const { limit, offset, orderClause, whereClause } = pagingAndSorting({ page, size, sortBy, order, filter, model: Store, qFields: ['name', 'address'] });

        const stores = await Store.findAll({ where: whereClause, limit, offset, order: orderClause });

        // attach avg rating and user-specific rating if user provided
        const storeIds = stores.map(s => s.id);
        const ratings = await Rating.findAll({ where: { storeId: storeIds } });

        const grouped = {};
        ratings.forEach(r => {
            grouped[r.storeId] = grouped[r.storeId] || [];
            grouped[r.storeId].push(r);
        });

        const result = stores.map(s => {
            const rs = grouped[s.id] || [];
            const avg = rs.length ? (rs.reduce((a, b) => a + b.value, 0) / rs.length).toFixed(2) : null;
            return { id: s.id, name: s.name, address: s.address, avgRating: avg };
        });

        res.json({ data: result });
    } catch (err) { next(err); }
};

exports.ownerDashboard = async (req, res, next) => {
    try {
        const ownerId = req.user.id;
        // find store
        const store = await Store.findOne({ where: { ownerId } });
        if (!store) return res.status(404).json({ message: 'Store not found for owner' });

        const ratings = await Rating.findAll({ where: { storeId: store.id }, include: [{ model: User, attributes: ['id', 'name', 'email'] }] });
        const avg = ratings.length ? (ratings.reduce((a, b) => a + b.value, 0) / ratings.length).toFixed(2) : null;
        res.json({ store: { id: store.id, name: store.name, address: store.address, avgRating: avg, ratings } });
    } catch (err) { next(err); }
};

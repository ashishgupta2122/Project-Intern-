const { User, Store, Rating, sequelize } = require('../config/db');
const { Op } = require('sequelize');
const { pagingAndSorting } = require('../utils/pagination');

exports.dashboard = async (req, res, next) => {
    try {
        const totalUsers = await User.count();
        const totalStores = await Store.count();
        const totalRatings = await Rating.count();
        res.json({ totalUsers, totalStores, totalRatings });
    } catch (err) { next(err); }
};

exports.createUser = async (req, res, next) => {
    try {
        const { name, email, password, address, role } = req.body;
        const user = await User.create({ name, email, password, address, role: role || 'USER' });
        res.status(201).json({ user });
    } catch (err) { next(err); }
};

exports.listStores = async (req, res, next) => {
    try {
        const { page, size, sortBy, order, filter } = req.query;
        const { limit, offset, orderClause, whereClause } = pagingAndSorting({ page, size, sortBy, order, filter, model: Store });

        // get stores with avg rating
        const stores = await Store.findAll({ where: whereClause, limit, offset, order: orderClause, include: [{ model: Rating }] });

        // attach avg rating
        const formatted = stores.map(s => {
            const ratings = s.Ratings || [];
            const avg = ratings.length ? (ratings.reduce((a, b) => a + b.value, 0) / ratings.length).toFixed(2) : null;
            return { id: s.id, name: s.name, email: s.email, address: s.address, avgRating: avg };
        });

        res.json({ data: formatted });
    } catch (err) { next(err); }
};

exports.listUsers = async (req, res, next) => {
    try {
        const { page, size, sortBy, order, filter } = req.query;
        const { limit, offset, orderClause, whereClause } = pagingAndSorting({ page, size, sortBy, order, filter, model: User });
        const users = await User.findAll({ where: whereClause, limit, offset, order: orderClause });
        res.json({ data: users });
    } catch (err) { next(err); }
};

exports.getUserDetails = async (req, res, next) => {
    try {
        const id = req.params.id;
        const user = await User.findByPk(id, { include: [{ model: Store, as: 'Store' }, { model: Rating }] });
        if (!user) return res.status(404).json({ message: 'User not found' });

        // If owner, compute store rating
        let ownerRating = null;
        const store = await Store.findOne({ where: { ownerId: user.id }, include: [Rating] });
        if (store && store.Ratings) {
            ownerRating = store.Ratings.length ? (store.Ratings.reduce((a, b) => a + b.value, 0) / store.Ratings.length).toFixed(2) : null;
        }

        res.json({ user: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role, ownerRating } });
    } catch (err) { next(err); }
};

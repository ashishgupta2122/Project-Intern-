const { Rating, Store } = require('../config/db');

exports.submitOrUpdateRating = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { storeId, value } = req.body;
        if (!storeId || !value) return res.status(400).json({ message: 'storeId and value required' });
        if (value < 1 || value > 5) return res.status(400).json({ message: 'Rating must be between 1 and 5' });

        // ensure store exists
        const store = await Store.findByPk(storeId);
        if (!store) return res.status(404).json({ message: 'Store not found' });

        // create or update
        const [rating, created] = await Rating.upsert({ userId, storeId, value }, { returning: true });
        res.json({ message: created ? 'Rating created' : 'Rating updated' });
    } catch (err) { next(err); }
};

exports.getUserRatingForStore = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const storeId = req.params.storeId;
        const rating = await Rating.findOne({ where: { userId, storeId } });
        res.json({ rating });
    } catch (err) { next(err); }
};

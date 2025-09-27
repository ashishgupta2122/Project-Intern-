const { Op } = require('sequelize');

exports.pagingAndSorting = ({ page = 1, size = 10, sortBy = 'id', order = 'ASC', filter, model, qFields = [] }) => {
    const limit = parseInt(size) || 10;
    const offset = ((parseInt(page) || 1) - 1) * limit;
    const orderClause = [[sortBy, order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']];

    let whereClause = {};
    if (filter) {
        try {
            const f = JSON.parse(filter);
            whereClause = { ...whereClause, ...f };
        } catch (e) {
            // not JSON, ignore
        }
    }

    // q: quick search across qFields
    if (typeof filter === 'string' && qFields.length) {
        whereClause = { [Op.or]: qFields.map(f => ({ [f]: { [Op.iLike || Op.like]: `%${filter}%` } })) };
    }

    return { limit, offset, orderClause, whereClause };
};

const jwt = require('jsonwebtoken');
const { User } = require('../config/db');

exports.protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) return res.status(401).json({ message: 'Not authorized' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.id);
        if (!user) return res.status(401).json({ message: 'Not authorized' });
        req.user = { id: user.id, role: user.role, email: user.email };
        next();
    } catch (err) {
        next(err);
    }
};

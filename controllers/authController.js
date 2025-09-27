const jwt = require('jsonwebtoken');
const { User } = require('../config/db');
const { registerValidator, loginValidator, passwordChangeValidator } = require('../validations/validators');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function signToken(user) {
    return jwt.sign({ id: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

exports.register = async (req, res, next) => {
    try {
        const { error } = registerValidator(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { name, email, address, password } = req.body;
        const exists = await User.findOne({ where: { email } });
        if (exists) return res.status(400).json({ message: 'Email already registered' });

        const user = await User.create({ name, email, address, password, role: 'USER' });
        const token = signToken(user);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
    try {
        const { error } = loginValidator(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const valid = await user.comparePassword(password);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

        const token = signToken(user);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
    try {
        const { error } = passwordChangeValidator(req.body);
        if (error) return res.status(400).json({ message: error.details[0].message });

        const user = await User.findByPk(req.user.id);
        user.password = req.body.password;
        await user.save();
        res.json({ message: 'Password updated' });
    } catch (err) { next(err); }
};

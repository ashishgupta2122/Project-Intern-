const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const { protect } = require('../middlewares/auth');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/change-password', protect, auth.changePassword);

module.exports = router;

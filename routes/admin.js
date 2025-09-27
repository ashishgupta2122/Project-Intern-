const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/roles');

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/dashboard', admin.dashboard);
router.post('/users', admin.createUser);
router.get('/stores', admin.listStores);
router.get('/users', admin.listUsers);
router.get('/users/:id', admin.getUserDetails);

module.exports = router;

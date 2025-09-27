const express = require('express');
const router = express.Router();
const storeCtrl = require('../controllers/storeController');
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/roles');

router.post('/', protect, authorize('ADMIN'), storeCtrl.createStore); // only admin can create stores
router.get('/', protect, storeCtrl.listStores);
router.get('/owner/dashboard', protect, authorize('OWNER'), storeCtrl.ownerDashboard);

module.exports = router;

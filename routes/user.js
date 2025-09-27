const express = require('express');
const router = express.Router();
const ratingCtrl = require('../controllers/ratingController');
const { protect } = require('../middlewares/auth');

router.use(protect);

// user actions
router.post('/rating', ratingCtrl.submitOrUpdateRating);
router.get('/rating/:storeId', ratingCtrl.getUserRatingForStore);

module.exports = router;

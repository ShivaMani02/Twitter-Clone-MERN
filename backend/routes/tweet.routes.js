const express = require('express');
const router = express.Router();
const {
  getTweets,
  createTweet,
  deleteTweet,
  toggleLike,
  getUserLikedTweets,
  getUserTweets,
} = require('../controllers/tweet.controller');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../utils/cloudinary');

router.get('/', getTweets);
router.post('/', protect, upload.single('image'), createTweet);
router.delete('/:id', protect, deleteTweet);
router.put('/:id/like', protect, toggleLike);
router.get('/likes/:userId', getUserLikedTweets);
router.get('/user/:userId', getUserTweets);

module.exports = router;

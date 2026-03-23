const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  toggleFollow,
  searchUsers,
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { upload } = require('../utils/cloudinary');

router.get('/search', searchUsers); // Place above /:username to avoid conflict
router.get('/:username', getUserProfile);
router.put('/profile', protect, upload.single('avatar'), updateUserProfile);
router.put('/:id/follow', protect, toggleFollow);

module.exports = router;

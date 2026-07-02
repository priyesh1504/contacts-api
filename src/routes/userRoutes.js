const express = require('express');
const router = express.Router();
const { getUserDetails, updateUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { updateUserSchema } = require('../validators/userValidator');

router.use(protect);
router.get('/me', getUserDetails);
router.patch('/me', validate(updateUserSchema), updateUserProfile);

module.exports = router;
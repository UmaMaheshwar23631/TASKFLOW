const express = require('express');
const { body } = require('express-validator');
const { updateProfile, changePassword } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.patch(
  '/',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email required'),
  ],
  updateProfile
);

router.patch('/password', changePassword);

module.exports = router;

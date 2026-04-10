const express = require('express');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router({ mergeParams: true }); // mergeParams gives access to :taskId

router.use(protect);

router.get('/', getComments);
router.post('/', addComment);
router.delete('/:commentId', deleteComment);

module.exports = router;

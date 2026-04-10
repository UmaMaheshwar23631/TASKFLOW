const Comment = require('../models/Comment');
const Task = require('../models/Task');

// GET /api/tasks/:taskId/comments
const getComments = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isInvolved =
      task.owner.toString() === req.user._id.toString() ||
      task.assignee?.toString() === req.user._id.toString();
    if (!isInvolved) return res.status(403).json({ message: 'Not authorized' });

    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch comments' });
  }
};

// POST /api/tasks/:taskId/comments
const addComment = async (req, res) => {
  const { body } = req.body;
  if (!body?.trim()) {
    return res.status(400).json({ message: 'Comment body is required' });
  }

  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const comment = await Comment.create({
      task: req.params.taskId,
      author: req.user._id,
      body: body.trim(),
    });

    await comment.populate('author', 'name email');
    res.status(201).json({ comment });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add comment' });
  }
};

// DELETE /api/tasks/:taskId/comments/:commentId
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the comment author can delete it' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete comment' });
  }
};

module.exports = { getComments, addComment, deleteComment };

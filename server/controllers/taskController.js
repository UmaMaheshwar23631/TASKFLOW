const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// GET /api/tasks  — get all tasks for current user (owned or assigned)
const getTasks = async (req, res) => {
  try {
    const { status, priority } = req.query;
    const filter = {
      $or: [{ owner: req.user._id }, { assignee: req.user._id }],
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const tasks = await Task.find(filter)
      .populate('owner', 'name email')
      .populate('assignee', 'name email')
      .sort({ createdAt: -1 });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('assignee', 'name email');

    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isOwnerOrAssignee =
      task.owner._id.toString() === req.user._id.toString() ||
      task.assignee?._id?.toString() === req.user._id.toString();

    if (!isOwnerOrAssignee) {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch task' });
  }
};

// POST /api/tasks
const createTask = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, status, priority, dueDate, assignee } = req.body;

  try {
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      assignee: assignee || null,
      owner: req.user._id,
    });

    const populated = await task.populate([
      { path: 'owner', select: 'name email' },
      { path: 'assignee', select: 'name email' },
    ]);

    res.status(201).json({ task: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create task' });
  }
};

// PATCH /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the task owner can edit it' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignee'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();
    await task.populate([
      { path: 'owner', select: 'name email' },
      { path: 'assignee', select: 'name email' },
    ]);

    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update task' });
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the task owner can delete it' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };

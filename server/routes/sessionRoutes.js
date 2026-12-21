const express = require('express');
const StudySession = require('../models/StudySession');
const auth = require('../middleware/authmiddleware');

const router = express.Router();

// ellaa routes um login panna user ku mattum
router.use(auth);

const FIELDS = ['subject', 'topic', 'studyDate', 'duration', 'reminderTime', 'status'];

// CREATE
router.post('/', async (req, res) => {
  try {
    const data = {};
    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    const session = await StudySession.create({ ...data, user: req.userId });
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ ALL (own sessions mattum)
router.get('/', async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.userId }).sort({
      studyDate: 1,
      reminderTime: 1,
    });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// READ ONE
router.get('/:id', async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.userId,
    });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const updates = {};
    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });
    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ message: 'Session deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
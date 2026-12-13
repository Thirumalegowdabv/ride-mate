const express = require('express');
const {
  createRide,
  getRides,
  getRideById,
  joinRide,
  leaveRide,
  deleteRide,
} = require('../controllers/rideController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getRides);
router.post('/', protect, createRide);
router.get('/:id', getRideById);
router.post('/:id/join', protect, joinRide);
router.post('/:id/leave', protect, leaveRide);
router.delete('/:id', protect, deleteRide);

module.exports = router;

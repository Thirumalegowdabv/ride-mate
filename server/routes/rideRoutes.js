const express = require('express');
const {
  createRide,
  getRides,
  getRideById,
  joinRide,
  leaveRide,
  approveRequest,
  declineRequest,
  completeRide,
  deleteRide,
} = require('../controllers/rideController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalProtect, getRides);
router.post('/', protect, createRide);
router.get('/:id', getRideById);
router.post('/:id/join', protect, joinRide);
router.post('/:id/requests/:requestId/approve', protect, approveRequest);
router.post('/:id/requests/:requestId/decline', protect, declineRequest);
router.post('/:id/complete', protect, completeRide);
router.post('/:id/leave', protect, leaveRide);
router.delete('/:id', protect, deleteRide);

module.exports = router;

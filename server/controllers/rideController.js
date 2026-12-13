const RidePost = require('../models/RidePost');

const userFields = 'name phone';
const populateUsers = (query) =>
  query.populate('creator', userFields).populate('passengers', userFields);

const createRide = async (req, res) => {
  try {
    const {
      origin,
      destination,
      departureTime,
      vehicleType,
      totalSeats,
      farePerSeat,
      notes,
    } = req.body;

    const ride = await RidePost.create({
      creator: req.user._id,
      origin,
      destination,
      departureTime,
      vehicleType,
      totalSeats,
      availableSeats: totalSeats,
      farePerSeat,
      notes,
    });

    return res.status(201).json({ success: true, ride });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to create ride',
    });
  }
};

const getRides = async (req, res) => {
  try {
    const { origin, destination, vehicleType, status = 'open' } = req.query;
    const filters = { status };

    if (origin) filters.origin = { $regex: origin, $options: 'i' };
    if (destination) {
      filters.destination = { $regex: destination, $options: 'i' };
    }
    if (vehicleType) filters.vehicleType = vehicleType;

    const rides = await populateUsers(
      RidePost.find(filters).sort({ departureTime: 1 })
    );

    return res.status(200).json({
      success: true,
      count: rides.length,
      rides,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to retrieve rides',
    });
  }
};

const getRideById = async (req, res) => {
  try {
    const ride = await populateUsers(RidePost.findById(req.params.id));
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found',
      });
    }

    return res.status(200).json({ success: true, ride });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to retrieve ride',
    });
  }
};

const joinRide = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found',
      });
    }

    const userId = req.user._id;
    if (ride.creator.equals(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Ride creator cannot join their own ride',
      });
    }
    if (ride.passengers.some((passenger) => passenger.equals(userId))) {
      return res.status(400).json({
        success: false,
        message: 'Already joined this ride',
      });
    }
    if (ride.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Ride is not open',
      });
    }
    if (ride.availableSeats <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No seats available',
      });
    }

    ride.passengers.push(userId);
    ride.availableSeats -= 1;
    if (ride.availableSeats === 0) ride.status = 'full';
    await ride.save();
    await ride.populate('creator passengers', userFields);

    return res.status(200).json({ success: true, ride });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to join ride',
    });
  }
};

const leaveRide = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found',
      });
    }

    const userId = req.user._id;
    const passengerIndex = ride.passengers.findIndex((passenger) =>
      passenger.equals(userId)
    );
    if (passengerIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You have not joined this ride',
      });
    }

    ride.passengers.splice(passengerIndex, 1);
    ride.availableSeats += 1;
    if (ride.status === 'full') ride.status = 'open';
    await ride.save();
    await ride.populate('creator passengers', userFields);

    return res.status(200).json({ success: true, ride });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to leave ride',
    });
  }
};

const deleteRide = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({
        success: false,
        message: 'Ride not found',
      });
    }
    if (!ride.creator.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ride',
      });
    }

    await ride.deleteOne();
    return res.status(200).json({
      success: true,
      message: 'Ride deleted',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to delete ride',
    });
  }
};

module.exports = {
  createRide,
  getRides,
  getRideById,
  joinRide,
  leaveRide,
  deleteRide,
};

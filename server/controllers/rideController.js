const RidePost = require('../models/RidePost');

const userFields = 'name phone';
const populateUsers = (query) =>
  query
    .populate('creator', userFields)
    .populate('passengers', userFields)
    .populate('requests.user', userFields);
const populateRide = (ride) =>
  ride.populate('creator passengers requests.user', userFields);
const getId = (value) => {
  if (value === null || value === undefined) return null;
  const id = typeof value === 'object' ? value._id ?? value.id : value;
  return id === null || id === undefined ? null : String(id);
};
const serializeRide = (ride, userId) => {
  const serializedRide = ride.toObject();
  const isCreator = getId(ride.creator) === getId(userId);
  const isApprovedPassenger = (ride.passengers || []).some(
    (passenger) => getId(passenger) === getId(userId),
  );

  if (!isCreator && !isApprovedPassenger) {
    if (serializedRide.creator) delete serializedRide.creator.phone;
    delete serializedRide.hostGender;
  }

  return serializedRide;
};

const createRide = async (req, res) => {
  try {
    const {
      origin,
      destination,
      departureTime,
      vehicleType,
      hostGender,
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
      hostGender,
      totalSeats,
      availableSeats: totalSeats,
      farePerSeat,
      notes,
    });

    await populateRide(ride);
    return res
      .status(201)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to create ride',
    });
  }
};

const getRides = async (req, res) => {
  try {
    const { origin, destination, vehicleType, status } = req.query;
    const filters = {};

    if (status && status !== 'all') {
      filters.status = status;
    } else if (!status) {
      filters.status = { $in: ['open', 'full'] };
    }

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
      rides: rides.map((ride) => serializeRide(ride, req.user?._id)),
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

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to retrieve ride',
    });
  }
};

const joinRide = async (req, res) => {
  try {
    const { pickupLocation, gender } = req.body;
    if (
      typeof pickupLocation !== 'string' ||
      pickupLocation.trim() === '' ||
      !['Male', 'Female'].includes(gender)
    ) {
      return res.status(400).json({
        success: false,
        message: 'A pickup location and valid gender are required',
      });
    }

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
    if (
      ride.requests.some(
        (request) =>
          request.user.equals(userId) && request.status === 'pending',
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this ride',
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

    ride.requests.push({
      user: userId,
      pickupLocation: pickupLocation.trim(),
      gender,
      status: 'pending',
    });
    await ride.save();
    await populateRide(ride);

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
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
    if (ride.status === 'completed' || ride.status === 'cancelled') {
      return res.status(400).json({
        message: 'Cannot leave a ride that is already completed or cancelled.',
      });
    }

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
    ride.requests.forEach((request) => {
      if (request.user.equals(userId) && request.status === 'approved') {
        request.status = 'declined';
      }
    });
    if (ride.status === 'full') ride.status = 'open';
    await ride.save();
    await populateRide(ride);

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to leave ride',
    });
  }
};

const approveRequest = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({ success: false, message: 'Ride not found' });
    }
    if (!ride.creator.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to approve requests for this ride',
      });
    }
    if (ride.availableSeats <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No seats available',
      });
    }

    const request = ride.requests.id(req.params.requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Join request not found',
      });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Join request is no longer pending',
      });
    }

    request.status = 'approved';
    if (!ride.passengers.some((passenger) => passenger.equals(request.user))) {
      ride.passengers.push(request.user);
      ride.availableSeats -= 1;
    }
    if (ride.availableSeats === 0) ride.status = 'full';
    await ride.save();
    await populateRide(ride);

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to approve join request',
    });
  }
};

const declineRequest = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({ success: false, message: 'Ride not found' });
    }
    if (!ride.creator.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to decline requests for this ride',
      });
    }

    const request = ride.requests.id(req.params.requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Join request not found',
      });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Join request is no longer pending',
      });
    }

    request.status = 'declined';
    await ride.save();
    await populateRide(ride);

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to decline join request',
    });
  }
};

const completeRide = async (req, res) => {
  try {
    const ride = await RidePost.findById(req.params.id);
    if (!ride) {
      return res.status(404).json({ success: false, message: 'Ride not found' });
    }
    if (!ride.creator.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this ride',
      });
    }
    if (ride.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cancelled rides cannot be completed',
      });
    }

    ride.status = 'completed';
    ride.requests.forEach((request) => {
      if (request.status === 'pending') request.status = 'declined';
    });
    await ride.save();
    await populateRide(ride);

    return res
      .status(200)
      .json({ success: true, ride: serializeRide(ride, req.user?._id) });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Unable to complete ride',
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
  approveRequest,
  declineRequest,
  completeRide,
  deleteRide,
};

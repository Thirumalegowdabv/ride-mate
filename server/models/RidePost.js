const mongoose = require('mongoose');

const ridePostSchema = new mongoose.Schema(
  {
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    origin: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    departureTime: {
      type: Date,
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ['Auto', 'Cab', 'Bike'],
      default: 'Auto',
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
      max: 6,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    farePerSeat: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    passengers: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
    },
    status: {
      type: String,
      enum: ['open', 'full', 'completed', 'cancelled'],
      default: 'open',
    },
  },
  { timestamps: true }
);

ridePostSchema.index({ origin: 1 });
ridePostSchema.index({ destination: 1 });
ridePostSchema.index({ departureTime: 1 });

module.exports = mongoose.model('RidePost', ridePostSchema);

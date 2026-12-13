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
    hostGender: {
      type: String,
      enum: ['Male', 'Female'],
      required: true,
      default: 'Male',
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
    requests: {
      type: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
          },
          pickupLocation: {
            type: String,
            required: true,
            trim: true,
          },
          gender: {
            type: String,
            enum: ['Male', 'Female'],
            required: true,
          },
          status: {
            type: String,
            enum: ['pending', 'approved', 'declined'],
            default: 'pending',
          },
          createdAt: {
            type: Date,
            default: Date.now,
          },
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

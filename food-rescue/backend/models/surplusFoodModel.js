const mongoose = require('mongoose');

const surplusFoodSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    quantity: {
      value: {
        type: Number,
        required: true
      },
      unit: {
        type: String,
        required: true,
        enum: ['pieces', 'kg', 'servings', 'liters', 'boxes']
      }
    },
    category: {
      type: String,
      required: true,
      enum: ['cooked', 'dairy', 'bakery', 'raw', 'packaged', 'other'],
      default: 'other'
    },
    expiryDate: {
      type: Date,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    storageCondition: {
      type: String,
      enum: ['refrigerated', 'frozen', 'room_temperature', 'hot'],
      default: 'room_temperature'
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    distance: {
      type: Number
    },
    is_edible: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['available', 'claimed', 'completed'],
      default: 'available',
    },
    location: {
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      },
      address: {
        type: String
      }
    },
    pickupTime: {
      type: Date,
      required: true
    },
    pickupWindow: {
      start: Date,
      end: Date
    },
    priorityScore: {
      type: Number,
      default: 0
    },
    priorityLevel: {
      type: String,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
      default: 'LOW'
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SurplusFood', surplusFoodSchema);
const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true
  },
  code: {
    type: String,
    required: [true, 'Please provide a coupon code'],
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
    default: 'percentage'
  },
  value: {
    type: Number,
    required: [true, 'Please provide discount value'],
    min: [0, 'Discount value must be positive'],
    validate: {
      validator: function(v) {
        if (this.type === 'percentage') {
          return v >= 0 && v <= 100;
        }
        return v >= 0;
      },
      message: 'Percentage discount must be between 0 and 100, fixed discount must be positive'
    }
  },
  minPurchaseAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscountAmount: {
    type: Number,
    default: null,
    min: 0
  },
  usageLimit: {
    type: Number,
    default: null,
    min: 0
  },
  usedCount: {
    type: Number,
    default: 0,
    min: 0
  },
  validFrom: {
    type: Date,
    default: Date.now
  },
  validUntil: {
    type: Date,
    required: [true, 'Please provide expiry date']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  }
}, {
  timestamps: true
});

// Index for faster lookup
couponSchema.index({ store: 1, code: 1 }, { unique: true });

// Pre-save hook to uppercase code
couponSchema.pre('save', function(next) {
  if (this.isModified('code')) {
    this.code = this.code.toUpperCase().trim();
  }
  next();
});

// Method to check if coupon is valid
couponSchema.methods.isValid = function(totalAmount) {
  const now = new Date();
  
  if (!this.isActive) {
    return { valid: false, message: 'Coupon is not active' };
  }
  
  if (now < this.validFrom || now > this.validUntil) {
    return { valid: false, message: 'Coupon has expired or is not yet valid' };
  }
  
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Coupon usage limit has been reached' };
  }
  
  if (totalAmount < this.minPurchaseAmount) {
    return { 
      valid: false, 
      message: `Minimum purchase amount of ₹${this.minPurchaseAmount} required` 
    };
  }
  
  return { valid: true };
};

// Method to calculate discount
couponSchema.methods.calculateDiscount = function(totalAmount) {
  let discount = 0;
  
  if (this.type === 'percentage') {
    discount = (totalAmount * this.value) / 100;
    if (this.maxDiscountAmount) {
      discount = Math.min(discount, this.maxDiscountAmount);
    }
  } else {
    discount = Math.min(this.value, totalAmount);
  }
  
  return Math.round(discount * 100) / 100; // Round to 2 decimal places
};

module.exports = mongoose.model('Coupon', couponSchema);

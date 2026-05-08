
const mongoose = require('mongoose');
const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,ref : 'User',required : true
  },
  fullName: { type: String, required: true},
  mobileNumber: { type: String, required: true},
  houseNumber: { type: String, required: true },
  street: { type: String, required: true },
  landmark: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Address', addressSchema);
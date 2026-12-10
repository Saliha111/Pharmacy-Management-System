const mongoose = require('mongoose');
const MedicineSchema = new mongoose.Schema({
    name: {
    type: String,
    required: true
  },

  category: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  price: {
    type: Number,
    required: true
  },

  quantity: {
    type: Number,
    required: true
  },

  expiryDate: {
    type: Date,
    required: true
  },

  manufacturer: {
    type: String,
    required: true
  },
  
  image: {
        type: String
    }

});

const MedicineModel = mongoose.model("medicines" , MedicineSchema);
module.exports = MedicineModel;
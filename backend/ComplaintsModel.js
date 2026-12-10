const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    reply:  {
         type: String,
         default: "" 
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const ComplaintModel = mongoose.model("complaints", ComplaintSchema);
module.exports = ComplaintModel;
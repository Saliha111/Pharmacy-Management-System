const mongoose = require('mongoose');

const conn = mongoose.connect('mongodb://localhost:27017/pharmacy')
if(conn){
    console.log('Connected MongoDB');
}
else{
    console.log('Failed to Connected MongoDB');
}

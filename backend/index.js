const db = require('./connection');
const express = require('express');
const bodyparser = require('body-parser');
const UserModel = require('./Models/UsersModel');
const MedicineModel = require('./Models/MedicinesModel');
const OrderModel = require('./Models/OrdersModel');
const ComplaintModel = require('./Models/ComplaintsModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
db


const app = express();
app.use(bodyparser.json());
app.use(cors());

app.get('/' , (req , res)=>{
    res.send("Dummy Api");
});

app.post('/register' , async (req , res)=>{
    try{
      const password = req.body.password;
      const saltrounds = 10;
      const newpassword = await bcrypt.hash(password , saltrounds);
      const data = new UserModel({
          name : req.body.name,
          email : req.body.email,
          password : newpassword,
          contact : req.body.contact,
          address : req.body.address,
          role: req.body.role
      });
      await data.save();
      res.send("User registered successfully");
    }
      catch(err){
        res.send("Error while registering user");
    }
});

app.post('/login' , async (req , res)=>{
   const e = req.body.email;
   const p = req.body.password;
   const finduser = await UserModel.findOne({ email : e});
   if(finduser){
     const pm = await bcrypt.compare(p , finduser.password);
     if(pm){
          const token = jwt.sign({ foo: 'bar' }, finduser.role, 
                { expiresIn: '2min' }
           );
            res.send({
                "message" : "User Login",
                "token" : token,
                "role" : finduser.role
            });
      } else{
            res.send("Invalid password");
        }
    }
    else{
        res.send("User not found");
    }
});


app.post('/medicine' , async (req , res)=>{
   try{
     const data = await new MedicineModel(req.body);
     await data.save();
     res.send("Medicine Added Successfully");
    }
    catch(error){
     res.send(error);
    }
});

app.get('/allmedicine' , async(req , res)=>{
    try{
        const data = await MedicineModel.find();
        res.send(data);
    }
    catch(err){
        res.send(err);
    }
});


app.post('/searchmedicine' , (req , res)=>{
   const name = req.body.name;
   res.send(name)
});


app.post('/order' , async (req , res)=>{
   try{
     const data = await new OrderModel(req.body);
     await data.save();
     res.send("Ordered Added Successfully");
    }
    catch(err){
     res.send("Failed to add order");
    }
});


app.get("/myorders", async (req, res) => {
  try {
    const orders = await OrderModel.find();
    res.send(orders);
  } catch (err) {
    res.send(err);
  }
});


app.delete("/order/:id", async (req, res) => {
  try {
    await OrderModel.findByIdAndDelete(req.params.id);
    res.send("Deleted successfully");
  } catch (err) {
    res.send("Failed to delete order");
  }
});


app.post("/complain", async (req, res) => {
  try {
    const { email, message } = req.body;
    const newComplaint = new ComplaintModel({ email, message });
    await newComplaint.save();
    res.send("Complaint submitted successfully");
  } catch (err) {
    res.send("Complaint not submitted");
  }
});


app.get("/allcomplain", async (req, res) => {
  try {
    const complaints = await ComplaintModel.find();
    res.send(complaints);
  } catch (err) {
    res.send(err);
  }
});


app.put("/reply/:id", async (req, res) => {
  try {
    const { reply } = req.body;
    await ComplaintModel.findByIdAndUpdate(req.params.id, { reply });
    res.send("Reply sent successfully");
  } catch (err) {
    res.send("Failed to send reply");
  }
});


app.get("/customer/complaints/:email", async (req, res) => {
  try {
    const userEmail = req.params.email;
    const complaints = await ComplaintModel.find({ email: userEmail });
    res.send(complaints);
  } catch (err) {
    res.send(err);
  }
});


app.delete("/medicine/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await MedicineModel.findByIdAndDelete(id);
    res.send("Medicine deleted successfully!");
  } catch (error) {
    res.send("Failed to delete medicine");
  }
});

app.put("/updateorder/:id", async (req, res) => {
  try {
    await OrderModel.findByIdAndUpdate(req.params.id, { status: "Completed" });
    res.send("Order completed successfully");
  } catch (err) {
    res.send("Error updating order");
  }
});

app.delete("/order/:id", async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (order && order.status === "Completed") {
      return res.send("Completed orders cannot be deleted!");
    }
    await OrderModel.findByIdAndDelete(req.params.id);
    res.send("Deleted successfully");
  } catch (err) {
    res.send("Failed to delete order");
  }
});

app.listen(5000);
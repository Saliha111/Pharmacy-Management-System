import React, { useState } from "react";
import { Link, useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';

function Register() {
  const usenavigate = useNavigate();
  const [name, setname] = useState("");
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [contact, setcontact] = useState("");
  const [address, setaddress] = useState("");
  const [role, setrole] = useState("");
  
  const handlechange = (e) => {
    if (e.target.name === "name") {
      setname(e.target.value);
    }
    if (e.target.name === "email") {
      setemail(e.target.value);
    }
    if (e.target.name === "password") {
      setpassword(e.target.value);
    }
    if (e.target.name === "contact") {
      setcontact(e.target.value);
    }
    if (e.target.name === "address") {
      setaddress(e.target.value);
    }
    if (e.target.name === "role") {
      setrole(e.target.value);
    } 
  };

  const handleRegister = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/register", {
      name,
      email,
      password,
      contact,
      address,
      role
    })
    .then((res) => {
        toast.success(res.data);
        usenavigate("/");
    })
    .catch((err) => {
        toast.error(err);
    });
  };

  return (
    <div 
      className="container-fluid min-vh-100 d-flex justify-content-center align-items-center py-2"
      style={{
        backgroundImage: "url('/img1.jpg')", 
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    > 
      <div className="card shadow p-4" style={{ width: "520px", backgroundColor: "rgba(255, 255, 255, 0.95)" }}>
         
        <div className="text-center mb-2">
          <h2 className="fw-bold">Create Account</h2>
          <h4 className="text-muted">Pharmacy Management System</h4>
        </div>

        <form>

          <div className="mb-2">
            <label className="form-label">Name: </label>
            <input
              name="name" 
              value={name} 
              onChange={handlechange}
              type="text"
              className="form-control"
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="mb-2">
            <label className="form-label">Email: </label>
            <input
              name="email" 
              value={email} 
              onChange={handlechange}
              type="email"
              className="form-control"
              placeholder="Enter your email"
              required
            />
          </div>

           <div className="mb-2">
            <label className="form-label">Password: </label>
            <input
              name="password" 
              value={password} 
              onChange={handlechange}
              type="password"
              className="form-control"
              placeholder="Enter password"
              required
            />
          </div>

          <div className="mb-2">
            <label className="form-label">Contact: </label>
            <input
              name="contact" 
              value={contact} 
              onChange={handlechange}
              type="text"
              className="form-control"
              placeholder="Enter your contact number"
              required
            />
          </div>
        
          <div className="mb-2">
            <label className="form-label">Address: </label>
            <input
              name="address" 
              value={address} 
              onChange={handlechange}
              type="text"
              className="form-control"
              placeholder="Confirm your address"
              required
            />
          </div>

          <div className="mb-2">
            <label className="form-label">Role:</label>
            <select
              name="role" 
              value={role} 
              onChange={handlechange}
              className="form-select rounded-3"
              required>
              <option value="">Select your role</option>
              <option value="Customer">Customer</option>
              <option value="Retailer">Retailer</option>
            </select>
          </div>

          <button type="button" className="btn btn-success w-100" onClick={handleRegister}>
            Register
          </button>
          
          <div className="text-center mt-3">
            <div className="btn btn-secondary w-100 p-2">
              If you have an account?{" "}
              <Link
                to='/'
                className="text-white text-decoration-none fw-bold">
                Login
              </Link>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
}

export default Register;
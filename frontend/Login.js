import React, { useState } from "react";
import { Link, useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';

function Login() {
    const usenavigate = useNavigate();

    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");

    const handlechange = (e) => {
        if (e.target.name === "email") {
            setemail(e.target.value);
        }
        if (e.target.name === "password") {
            setpassword(e.target.value);
        }
    };

     const handleLogin = (e) => {
        e.preventDefault();
        axios.post("http://localhost:5000/login", { email, password })
        .then((res) => {
            toast.success("Login Successful");
            if (res.data.role === "Retailer") {
                usenavigate("/retailerhome");
            } else {
                usenavigate("/home");
            }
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
      }}>

      <div className="card shadow p-4" style={{ width: "450px", backgroundColor: "rgba(255, 255, 255, 0.95)" }}>

        <div className="text-center mb-2">
          <h2 className="fw-bold">Welcome Back</h2>
          <h4 className="text-muted">Pharmacy Management System</h4>
        </div>

        <form>

          <div className="mb-2">
            <label className="form-label">Email:</label>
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
            <label className="form-label">Password:</label>
            <input
              name="password" 
              value={password}  
              onChange={handlechange}
              type="password"
              className="form-control"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="button" className="btn btn-success w-100" onClick={handleLogin}>
            Login
          </button>

          <div className="text-center mt-3">
            <button
              type="button"
              className="btn btn-secondary w-100">
              Don't have an account?{" "}
              <Link
                to='/register'
                className="text-white text-decoration-none fw-bold">
                Register
              </Link>
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}

export default Login;
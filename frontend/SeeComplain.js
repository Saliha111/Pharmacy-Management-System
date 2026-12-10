import React, { useState, useEffect } from 'react';
import { Link , useNavigate} from 'react-router';
import "./RetailerHome.css";
import axios from 'axios';
import { toast } from 'react-toastify';

function SeeComplain() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [reply, setReply] = useState({});

  
  const handleChange = (id, e) => {
    setReply({ ...reply, [id]: e.target.value });
  }

  useEffect(() => {
    axios.get("http://localhost:5000/allcomplain")
      .then((res) => {
        setComplaints(res.data);
      })
      .catch((err) => {
        toast.error(err);
      });
  }, []);

const sendReply = (id) => {
    const singleReply = reply[id]; 

    axios.put(`http://localhost:5000/reply/${id}`, { reply: singleReply })
      .then((res) => {
        toast.success(res.data);
        setComplaints(complaints.map(item => item._id === id ? { ...item, reply: singleReply } : item));
        setReply({ ...reply, [id]: "" }); 
      })
      .catch((err) => {
        toast.error(err);
      });
  };
  return (
     
    <div className="retailer-page">
    
  
          <aside className="retailer-sidebar">
            <h2>💊 MediCare</h2>
    
            <p className="sidebar-label">
              RETAILER PANEL
            </p>
    
            <Link to="/retailerhome">
              💊 Medicines
            </Link>
    
    
             <Link to={'/seecomplain'}>
             💬 See Complain
             </Link>
    
            <Link to="/seeorder">
              📦 Customer Orders
            </Link>
    
            <div className="sidebar-bottom">
              <span>Retailer Account</span>
              <small>Manage your pharmacy</small>
            </div>
          </aside>

    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "800px" }}>
        
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-success">💬 Customer Complaints</h2>
        
        </div>
        
        <div className="row g-3">
          {complaints.map((item, index) => (
            <div className="col-12" key={item._id || index}>
              <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
                
                <p className="small text-muted mb-1">
                  <strong>Email:</strong> {item.email}
                </p>
                
                <div className="bg-light p-3 rounded-3 mb-3">
                  <strong>Complaint:</strong> {item.message}
                </div>

                <div className="mb-2">
                  <strong className="text-success small">Retailer Reply:</strong>
                  <p className="text-dark small mb-2">{item.reply || "No reply yet."}</p>
                </div>

                <div className="d-flex gap-2">
                  <input 
                    type="text" 
                    className="form-control form-control-sm" 
                    placeholder="Write a reply..."
                    value={reply[item._id] || ""}
                    onChange={(e) => handleChange(item._id, e)}
                  />
                  <button 
                    className="btn btn-success btn-sm px-3"
                    onClick={() => sendReply(item._id)} >
                    Send
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
    </div>
  );
}

export default SeeComplain;
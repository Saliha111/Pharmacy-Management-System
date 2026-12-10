import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

function Complain() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [myComplaints, setMyComplaints] = useState([]);

  const handlechange = (e) => {
    if (e.target.type === 'email') {
      setEmail(e.target.value);
      fetchMyComplaints(e.target.value);
    } else if (e.target.tagName === 'TEXTAREA') {
        setMessage(e.target.value);
    }
  }

  const handleComplaintSubmit = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/complain", { email, message })
      .then((res) => {
        toast.success(res.data);
        fetchMyComplaints(email); 
        setMessage('');
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  const fetchMyComplaints = (searchEmail) => {
    if (!searchEmail) return;
    axios.get(`http://localhost:5000/customer/complaints/${searchEmail}`)
      .then((res) => {
        setMyComplaints(res.data);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "700px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-success mb-1">💬 Customer Support</h2>
            <p className="text-muted small mb-0">Have an issue? Submit your complaint below.</p>
          </div>
        </div>

        <div className="card shadow-sm border-0 rounded-3 p-4 bg-white mb-4">
          <form>
            <div className="mb-3">
              <label className="form-label fw-bold text-dark small">Your Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="Enter your registered email"
                value={email}
                onChange={handlechange}
                required 
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-bold text-dark small">Complaint / Issue Message</label>
              <textarea 
                className="form-control" 
                rows="4" 
                placeholder="Describe your issue or feedback in detail..."
                value={message}
                onChange={handlechange}
                required
              ></textarea>
            </div>

            <div className="d-grid">
              <button type="button" className="btn btn-success fw-semibold py-2"
               onClick={handleComplaintSubmit}>
               Submit Complaint
              </button>
            </div>
          </form>
        </div>

        {email && myComplaints.length > 0 && (
          <div>
            <h4 className="fw-bold text-dark mb-3">📋 Your Submitted Complaints</h4>
            <div className="row g-3">
              {myComplaints.map((item, index) => (
                <div className="col-12" key={item._id || index}>
                  <div className="card shadow-sm border-0 p-3 bg-white rounded-3">
                    <div className="bg-light p-2 rounded-2 mb-2 small">
                      <strong>Your Complaint:</strong> {item.message}
                    </div>

                    <div className="mb-0">
                      <strong className="text-success small">Retailer Reply:</strong>
                      <p className="text-dark small mb-0">{item.reply || "Waiting for retailer reply..."}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Complain;
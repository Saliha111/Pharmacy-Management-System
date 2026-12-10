import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';
import "./RetailerHome.css";

function SeeOrder() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => {
    axios.get("http://localhost:5000/myorders")
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        toast.error("Failed to load customer orders");
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCompleteOrder = (id) => {
    axios.put(`http://localhost:5000/updateorder/${id}`)
      .then((res) => {
        toast.success(res.data);
        setOrders(orders.map(order => 
          order._id === id ? { ...order, status: "Completed" } : order
        ));
      })
      .catch((err) => {
        toast.error("Failed to update order status");
      });
  };

  return (
    <div className="retailer-page">
      <aside className="retailer-sidebar">
        <h2>💊 MediCare</h2>
        <p className="sidebar-label">RETAILER PANEL</p>
 
        <Link to="/retailerhome"> 💊 Medicines </Link>
        <Link to={'/seecomplain'}>💬 See Complain</Link>
        <Link to='/seeorder'>📦 Customer Orders</Link>
 
        <div className="sidebar-bottom">
          <span>Retailer Account</span>
          <small>Manage your pharmacy</small>
        </div>
      </aside> 
    
      <div className="bg-light min-vh-100 py-4" style={{ flexGrow: 1 }}>
        <div className="container" style={{ maxWidth: "900px" }}>
          
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold text-success mb-1">🛒 Customer Orders</h2>
              <p className="text-muted small mb-0">Manage all orders placed by customers.</p>
            </div>
            <button 
              className="btn btn-outline-secondary btn-sm"
              onClick={() => navigate("/retailerhome")}
            >
              ← Back to Dashboard
            </button>
          </div>

          <div className="row g-4">
            {orders.length > 0 ? (
              orders.map((order, index) => {
                const isCompleted = order.status === "Completed";

                return (
                  <div className="col-12" key={order._id || index}>
                    <div className="card shadow-sm border-0 rounded-3 p-4 bg-white">
                      
                      <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                        <div>
                          <span className="text-muted small">Order ID: </span>
                          <strong className="text-secondary">{order._id}</strong>
                        </div>
                        <div className="d-flex gap-2 align-items-center">
                          <span className={`badge ${isCompleted ? 'bg-success' : 'bg-warning text-dark'} px-3 py-2`}>
                            {order.status ? order.status : "Pending"}
                          </span>
                          <span className="badge bg-secondary px-3 py-2">
                            {order.paymentMethod ? order.paymentMethod.toUpperCase() : "COD"}
                          </span>
                        </div>
                      </div>

                      <div className="mb-3 bg-light p-3 rounded-3">
                        <h6 className="fw-bold text-dark mb-2">Customer Details:</h6>
                        <p className="text-muted small mb-1">
                          👤 <strong>Name:</strong> {order.shippingDetails?.fullName}
                        </p>
                        <p className="text-muted small mb-2">
                          📞 <strong>Phone:</strong> {order.shippingDetails?.phone}
                        </p>
                        <h6 className="fw-bold text-dark mb-1 mt-2">Shipping Address:</h6>
                        <p className="text-muted small mb-0">
                          📍 {order.shippingDetails?.address}, {order.shippingDetails?.city}
                        </p>
                      </div>

                      <div className="mb-3">
                        <h6 className="fw-bold text-dark mb-2">Ordered Items:</h6>
                        <div className="bg-light p-3 rounded-3">
                          {order.medicines?.map((med, idx) => (
                            <div key={idx} className="d-flex justify-content-between align-items-center mb-1 text-muted small">
                              <span>{med.medicineName} (x{med.quantity})</span>
                              <strong className="text-dark">Rs. {med.price * med.quantity}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top mb-3">
                        <span className="text-muted fw-bold">Total Amount:</span>
                        <span className="fw-bold text-success fs-5">Rs. {order.totalAmount}</span>
                      </div>

                      {!isCompleted ? (
                        <button
                          onClick={() => handleCompleteOrder(order._id)}
                          className="btn btn-success fw-semibold btn-sm w-100"
                        >
                          ✔ Mark as Done / Complete
                        </button>
                      ) : (
                        <div className="text-success fw-bold small text-center py-1">
                          ✔ Order Completed Successfully
                        </div>
                      )}

                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-12 text-center py-5">
                <h5 className="text-muted">No customer orders found.</h5>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default SeeOrder;
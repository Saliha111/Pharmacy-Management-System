import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://localhost:5000/myorders")
      .then((res) => {
        setOrders(Array.isArray(res.data) ? res.data : res.data.orders || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
        toast.error("Failed to load your orders");
        setLoading(false);
      });
  }, []);

  const handleDeleteOrder = (orderId) => {
    axios.delete(`http://localhost:5000/order/${orderId}`)
      .then((res) => {
        toast.success(res.data);
        setOrders(orders.filter((order) => order._id !== orderId));
      })
      .catch((err) => {
        const errorMsg = err.response?.data || "Failed to delete order";
        toast.error(errorMsg);
      });
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "900px" }}>
        
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-success mb-1">📦 My Orders</h2>
            <p className="text-muted small mb-0">View the history of all your placed medicine orders.</p>
          </div>
  
        </div>

        {orders.length === 0 ? (
          <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-3">
            <h4 className="fw-bold text-dark mb-2">No Orders Found</h4>
            <p className="text-muted mb-3">You haven't placed any orders yet.</p>
            <Link to="/customerdashboard" className="btn btn-success fw-bold mx-auto" style={{ width: "200px" }}>
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {orders.map((order, index) => {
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

                        <span className="badge bg-success px-3 py-2">
                          {order.paymentMethod ? order.paymentMethod.toUpperCase() : "COD"}
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1">Shipping Details:</h6>
                      <p className="text-muted small mb-0">
                        <strong>{order.shippingDetails?.fullName}</strong> ({order.shippingDetails?.phone}) — {order.shippingDetails?.address}, {order.shippingDetails?.city}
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

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <div>
                        <span className="text-muted fw-bold">Total Payable: </span>
                        <span className="fw-bold text-success fs-5">Rs. {order.totalAmount}</span>
                      </div>

                      {!isCompleted && (
                        <button 
                          className="btn btn-danger btn-sm fw-semibold px-3"
                          onClick={() => handleDeleteOrder(order._id)}
                        >
                          Delete Order
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

export default MyOrders;
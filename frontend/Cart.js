import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

function Cart() {
  const usenavigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartItems(savedCart);
  }, []);

  const totalAmount = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

    const removeItem = (index) => {
    const updatedCart = cartItems.filter((_, i) => i !== index);
    setCartItems(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    toast.info("Item removed from cart");
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.warning("Your cart is empty!");
      return;
    }

    const orderData = {
      customerEmail: "",
      medicines: cartItems.map((item) => ({
        medicineName: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalAmount: totalAmount
    };

    axios.post("http://localhost:5000/order", orderData)
      .then((res) => {
        toast.success(res.data);
        localStorage.removeItem("cart"); 
        setCartItems([]);
        setTimeout(() => {
          usenavigate("/customerdashboard"); 
        }, 1500);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-success">Medicine Cart</h2>
          <button 
            className="btn btn-outline-secondary btn-sm"
            onClick={() => usenavigate("/home")} > Back 
          </button>
        </div>

        {cartItems.length > 0 ? (
          <div className="row">
            <div className="col-md-8">
              {cartItems.map((item, index) => (
                <div className="card mb-3 shadow-sm border-0 rounded-3 p-3" key={index}>
                  <div className="row align-items-center">
                    <div className="col-md-2">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="img-fluid rounded"
                        style={{ height: "70px", width: "70px", objectFit: "cover" }}
                      />
                    </div>
                    <div className="col-md-4">
                      <h5 className="fw-bold mb-1 text-success">{item.name}</h5>
                      <p className="text-muted small mb-0">Rs. {item.price} each</p>
                    </div>
                    <div className="col-md-3">
                      <span className="fw-bold">Quantity: {item.quantity}</span>
                    </div>
                    <div className="col-md-2">
                      <span className="fw-bold text-dark">Rs. {item.price * item.quantity}</span>
                    </div>
                    <div className="col-md-1 text-end">
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => removeItem(index)} >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="col-md-4">
              <div className="card shadow-sm border-0 rounded-3 p-4 bg-white">
                <h4 className="fw-bold mb-3 text-dark">Order Summary</h4>
                <hr />
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Total Items:</span>
                  <span className="fw-bold">{cartItems.length}</span>
                </div>
                <div className="d-flex justify-content-between mb-4">
                  <span className="text-muted">Total Amount:</span>
                  <span className="fw-bold text-success fs-5">Rs. {totalAmount}</span>
                </div>
               <button 
                className="btn btn-success w-100 py-2 fw-bold"
                onClick={() => usenavigate("/checkout")}>
                Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-5">
            <h4 className="text-muted mb-3">Your medicine cart is empty!</h4>
            <button 
              className="btn btn-success"
              onClick={() => usenavigate("/customerdashboard")}>
              Browse Medicines
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
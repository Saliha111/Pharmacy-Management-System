import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import axios from 'axios';
import { toast } from 'react-toastify';

function Checkout() {
  const usenavigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    cardName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });

  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    setCart(currentCart);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePaymentChange = (method) => {
    setPaymentMethod(method);
  };

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const shipping = subtotal > 0 ? 150 : 0;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        customerEmail: formData.email || "",
        shippingDetails: {
          fullName: formData.fullName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode
        },
        paymentMethod: paymentMethod,
        medicines: cart.map((item) => ({
          medicineName: item.name || item.title,
          price: item.price,
          quantity: item.quantity
        })),
        totalAmount: total
      };

      await axios.post("http://localhost:5000/order", orderData);

      localStorage.removeItem('cart');
      window.dispatchEvent(new Event('cartUpdated'));
      toast.success('Order confirmed!');
      setSubmitted(true);
    } catch (error) {
      console.error("Order error:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="container text-center py-5">
        <div className="card shadow-sm p-5 border-0 mx-auto" style={{ maxWidth: "500px" }}>
          <div className="text-success fs-1 mb-3">✓</div>
          <h1 className="fw-bold text-success mb-2">Order Confirmed!</h1>
          <p className="text-muted">Thank you for your purchase. Your order has been successfully placed.</p>
          <Link to="/myorders" className="btn btn-success mt-3 fw-bold">
            My order
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container text-center py-5">
        <div className="card shadow-sm p-5 border-0 mx-auto" style={{ maxWidth: "500px" }}>
          <div className="fs-1 mb-3">🛒</div>
          <h1 className="fw-bold text-dark mb-2">Your Cart Is Empty</h1>
          <p className="text-muted">You need to add products to your cart before checking out.</p>
          <Link to="/" className="btn btn-success mt-3 fw-bold">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "1000px" }}>
        
        {/* Header */}
        <div className="mb-4">
          <span className="text-success fw-bold small">CHECKOUT</span>
          <h1 className="fw-bold text-dark">Complete Your Order</h1>
          <p className="text-muted">Enter your information below to place your order.</p>
        </div>

        <form onSubmit={handleSubmit} id="checkout-form">
          <div className="row g-4">
            
            {/* Left Side: Form */}
            <div className="col-lg-7">
              
              {/* Customer Info */}
              <div className="card shadow-sm border-0 p-4 mb-4 rounded-3">
                <h4 className="fw-bold text-success mb-3">1. Customer Information</h4>
                
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    className="form-control"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small fw-bold">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="example@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small fw-bold">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      placeholder="+92 300 1234567"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold">Delivery Address</label>
                  <textarea
                    name="address"
                    className="form-control"
                    rows="3"
                    placeholder="Enter your complete delivery address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small fw-bold">City</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      placeholder="Enter your city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-muted small fw-bold">Postal Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      className="form-control"
                      placeholder="Enter postal code"
                      value={formData.postalCode}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="card shadow-sm border-0 p-4 rounded-3">
                <h4 className="fw-bold text-success mb-3">2. Payment Method</h4>
                
                <div className="d-flex gap-3 mb-3">
                  <div 
                    className={`border p-3 rounded flex-fill cursor-pointer ${paymentMethod === 'cod' ? 'border-success bg-light' : ''}`}
                    onClick={() => handlePaymentChange('cod')}
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => handlePaymentChange('cod')}
                      className="me-2"
                    />
                    <strong>Cash on Delivery</strong>
                  </div>

                  <div 
                    className={`border p-3 rounded flex-fill cursor-pointer ${paymentMethod === 'card' ? 'border-success bg-light' : ''}`}
                    onClick={() => handlePaymentChange('card')}
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => handlePaymentChange('card')}
                      className="me-2"
                    />
                    <strong>Credit / Debit Card</strong>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <div className="mt-3 p-3 bg-light rounded border">
                    <h6 className="fw-bold text-dark mb-3">Card Details</h6>
                    <div className="mb-3">
                      <label className="form-label text-muted small fw-bold">Name on Card</label>
                      <input
                        type="text"
                        name="cardName"
                        className="form-control"
                        placeholder="Enter name on card"
                        value={formData.cardName}
                        onChange={handleChange}
                        required={paymentMethod === 'card'}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label text-muted small fw-bold">Card Number</label>
                      <input
                        type="text"
                        name="cardNumber"
                        className="form-control"
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        required={paymentMethod === 'card'}
                      />
                    </div>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label text-muted small fw-bold">Expiry Date</label>
                        <input
                          type="text"
                          name="expiryDate"
                          className="form-control"
                          placeholder="MM / YY"
                          maxLength="5"
                          value={formData.expiryDate}
                          onChange={handleChange}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label text-muted small fw-bold">CVV</label>
                        <input
                          type="password"
                          name="cvv"
                          className="form-control"
                          placeholder="123"
                          maxLength="4"
                          value={formData.cvv}
                          onChange={handleChange}
                          required={paymentMethod === 'card'}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Right Side: Order Summary */}
            <div className="col-lg-5">
              <div className="card shadow-sm border-0 p-4 rounded-3">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <h4 className="fw-bold text-dark mb-0">Order Summary</h4>
                  <span className="badge bg-success">
                    {cart.reduce((total, item) => total + item.quantity, 0)} items
                  </span>
                </div>

                <div className="mb-3" style={{ maxHeight: "250px", overflowY: "auto" }}>
                  {cart.map((item, index) => (
                    <div key={item.id || index} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                      <div>
                        <h6 className="mb-0 fw-bold">{item.name || item.title}</h6>
                        <small className="text-muted">Qty: {item.quantity}</small>
                      </div>
                      <span className="fw-bold">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Subtotal</span>
                  <strong>Rs. {subtotal.toFixed(2)}</strong>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Shipping</span>
                  <strong>Rs. {shipping.toFixed(2)}</strong>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-4">
                  <span className="fw-bold fs-5">Total</span>
                  <strong className="text-success fs-4">Rs. {total.toFixed(2)}</strong>
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100 py-2 fw-bold mb-2"
                  disabled={loading}
                >
                  {loading ? "Processing Order..." : "Place Order"}
                </button>

                <Link to="/cart" className="btn btn-outline-secondary w-100 btn-sm">
                  ← Back to Cart
                </Link>
              </div>
            </div>

          </div>
        </form>

      </div>
    </div>
  );
}

export default Checkout;
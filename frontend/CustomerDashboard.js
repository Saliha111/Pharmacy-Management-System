import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");

  const handleChange = (e) => {
    setSearch(e.target.value);
  };

  const [cartCount, setCartCount] = useState(() => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    return cart.reduce((total, item) => total + item.quantity, 0);
  });

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:5000/allmedicine"),
      axios.get("http://localhost:5000/myorders")
    ])
      .then(([medRes, orderRes]) => {
        const allMeds = Array.isArray(medRes.data) ? medRes.data : [];
        const allOrders = Array.isArray(orderRes.data) ? orderRes.data : [];
        const savedCart = JSON.parse(localStorage.getItem("cart")) || [];

        const syncedMedicines = allMeds.map((med) => {
          let orderedQty = 0;
          allOrders.forEach((order) => {
            if (order.medicines && Array.isArray(order.medicines)) {
              order.medicines.forEach((item) => {
                if (
                  item.medicineName &&
                  item.medicineName.toLowerCase() === (med.name || "").toLowerCase()
                ) {
                  orderedQty += Number(item.quantity || 0);
                }
              });
            }
          });

          const cartItem = savedCart.find(
            (c) => (c.name || "").toLowerCase() === (med.name || "").toLowerCase()
          );
          let inCartQty = 0;
          if (cartItem) {
            inCartQty = Number(cartItem.quantity || 0);
          }

          const dbQty = Number(med.quantity || 0);
          const remainingQty = Math.max(0, dbQty - orderedQty - inCartQty);
          return { ...med, quantity: remainingQty };
        });

        setMedicines(syncedMedicines);
      })
      .catch((err) => {
        toast.error(err);
      });
  }, []);

  const filteredMedicines = medicines.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const getImage = (name) => {
    const lowerName = (name || "").toLowerCase();
    if (lowerName.includes("panadol")) {
      return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500";
    } else if (lowerName.includes("brufen")) {
      return "https://pharmacy.tabbaheart.org/images/product_gallery/1756376714_001021001001730015.jpg";
    } else if (lowerName.includes("disprin")) {
      return "https://images.unsplash.com/photo-1550572017-edd951b55104?w=500";
    } else if (lowerName.includes("cough syrup")) {
      return "https://herbiotics.com.pk/cdn/shop/files/mgkon_syrup.png?v=1718876327";
    } else if (lowerName.includes("augmentin")) {
      return "https://cdn.apkamuaalij.com/production/medicines/c136bd80-90e6-4b6c-9ed7-0400d60337ce-20260115T110137482Z.jpg";
    } else {
      return "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500";
    }
  };

  const resolveImageSrc = (item) => {
    if (item.image && item.image.trim() !== "") {
      return item.image;
    }
    return getImage(item.name);
  };

  const renderCartBadge = () => {
    if (cartCount > 0) {
      return (
        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
          {cartCount}
        </span>
      );
    }
    return null;
  };

  const add = (med) => {
    if (med.quantity <= 0) {
      toast.error("Out of stock!");
      return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find((item) => item.name === med.name);

    const medImage = med.image || getImage(med.name);
    if (existing) {
      existing.quantity++;
      existing.image = medImage;
    } else {
      cart.push({ ...med, image: medImage, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    const total = cart.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    setCartCount(total);

    const updatedMedicines = medicines.map((m) => {
      if (m.name === med.name) {
        return { ...m, quantity: m.quantity - 1 };
      }
      return m;
    });
    setMedicines(updatedMedicines);

    toast.success("Medicine added to cart!");
  };

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="bg-light min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-dark bg-success px-4 shadow-sm">
        <a className="navbar-brand fw-bold" href="/home">
          Pharmacy Store
        </a>
        <div className="d-flex w-50 mx-auto">
          <input
            type="text"
            className="form-control"
            placeholder="Search medicines..."
            value={search}
            onChange={handleChange}/>
        </div>

        <div className="d-flex align-items-center gap-3">

          <button 
            onClick={() => navigate("/cart")} 
            className="btn btn-light text-success fw-bold position-relative">
            🛒 Cart 
            {renderCartBadge()}
          </button>

          <button
            className="btn btn-outline-light"
            onClick={handleLogout}>
            Logout
          </button>

        </div>
      </nav>

      <div className="container py-4">

        <h3 className="fw-bold mb-4 text-success"> <center> Our Medicines</center> </h3>

        <div className="row">

          {filteredMedicines.map((item) => (
            <div
              className="col-lg-3 col-md-4 col-sm-6 mb-4"
              key={item._id || item.id || item.name}>
              <div className="card h-100 shadow-sm border-0 bg-white">

                <img
                  src={resolveImageSrc(item)}
                  alt={item.name}
                  className="card-img-top bg-white"
                  style={{
                    height: "160px",
                    width: "100%",
                    objectFit: "contain",
                    padding: "8px",
                    backgroundColor: "#ffffff"
                  }}
                />

                <div className="card-body d-flex flex-column bg-white">

                  <h5 className="card-title text-success fw-bold">
                    {item.name}
                  </h5>

                  <p className="small mb-1">
                    <strong>Category:</strong> {item.category}
                  </p>

                  <p className="small mb-1">
                    <strong>Description:</strong> {item.description}
                  </p>

                  <h6 className="fw-bold">
                    Rs. {item.price}
                  </h6>
                  
                  <p className="small mb-2">
                    <strong>Available Qty:</strong> {item.quantity}
                  </p>
                  
                  <p className="small mb-1">
                    <strong>Expiry:</strong> {item.expiryDate}
                  </p>

                  <p className="small mb-1">
                    <strong>Manufacturer:</strong> {item.manufacturer}
                  </p>
                  
                  <button
                    className="btn btn-success w-100 mt-auto"
                    onClick={() => add(item)}>
                    Add to Cart
                  </button>

                </div>
              </div>
            </div>
          ))}

        </div>
      </div> 
    </div>
  );
}

export default CustomerDashboard;
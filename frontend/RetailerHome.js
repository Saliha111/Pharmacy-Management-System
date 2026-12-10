import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import axios from "axios";
import "./RetailerHome.css";
import { toast } from "react-toastify";
import { Link } from "react-router";

function RetailerHome() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState(""); 
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [image, setImage] = useState("");
  
  const [search, setSearch] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([
    { id: 1, name: "MediSupply Ltd", status: "Awaiting confirmation" },
    { id: 2, name: "HealthCare Pharma", status: "Shipment delayed" },
    { id: 3, name: "Global Medical", status: "Invoice ready" },
    { id: 4, name: "BioGen Labs", status: "Quote received" }
  ]);

  const handleChange = (e) => {
    if (e.target.name === "name") {
      setName(e.target.value);
    } else if (e.target.name === "category") {
      setCategory(e.target.value);
    } else if (e.target.name === "description") {
      setDescription(e.target.value);
    } else if (e.target.name === "price") {
      setPrice(e.target.value);
    } else if (e.target.name === "quantity") {
      setQuantity(e.target.value);
    } else if (e.target.name === "expiryDate") {
      setExpiryDate(e.target.value);
    } else if (e.target.name === "manufacturer") {
      setManufacturer(e.target.value);
    } else if (e.target.name === "image") {
      setImage(e.target.value);
    }
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const fetchMedicines = () => {
    axios
      .get("http://localhost:5000/allmedicine") 
      .then((res) => {
        setMedicines(res.data);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  const fetchOrders = () => {
    axios.get("http://localhost:5000/myorders")
      .then((res) => {
        setOrders(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  useEffect(() => {
    fetchMedicines();
    fetchOrders();
  }, []);

  const handlesubmit = (e) => {
    e.preventDefault();
    const newMedicine = {
      name, category, description, price, quantity, expiryDate, manufacturer, image,
    };
    axios.post("http://localhost:5000/medicine", newMedicine)
      .then((res) => {
        toast.success(res.data);
        fetchMedicines();
        
        setName("");
        setCategory("");
        setDescription("");
        setPrice("");
        setQuantity("");
        setExpiryDate("");
        setManufacturer("");
        setImage("");
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  const deleteMedicine = (id) => {
    axios.delete(`http://localhost:5000/medicine/${id}`)
      .then((res) => {
        toast.success(res.data);
        setMedicines(medicines.filter((item) => item._id !== id));
      })
      .catch((err) => {
        toast.error(err);
      });
  };

  const getOrderedQuantityForMedicine = (medName) => {
    let totalOrdered = 0;
    orders.forEach((order) => {
      if (order.medicines && Array.isArray(order.medicines)) {
        order.medicines.forEach((med) => {
          if (med.medicineName && med.medicineName.toLowerCase() === (medName || "").toLowerCase()) {
            totalOrdered += Number(med.quantity || 0);
          }
        });
      }
    });
    return totalOrdered;
  };

  const updatedMedicines = medicines.map((item) => {
    const dbQty = Number(item.quantity || 0);
    const orderedQty = getOrderedQuantityForMedicine(item.name);
    const effectiveQty = Math.max(0, dbQty - orderedQty);
    return { ...item, remainingQty: effectiveQty };
  });

  const filteredMedicines = Array.isArray(updatedMedicines) 
    ? updatedMedicines.filter((item) => item.name?.toLowerCase().includes(search.toLowerCase()))
    : [];

  const totalProductsCount = medicines.length;
  const totalStockQty = updatedMedicines.reduce((acc, item) => acc + item.remainingQty, 0);
  const totalInventoryValue = updatedMedicines.reduce((acc, item) => acc + (Number(item.price || 0) * item.remainingQty), 0);
  
  const lowStockList = updatedMedicines.filter((item) => item.remainingQty < 10);
  const lowStockCount = lowStockList.length;

  const getLowStockText = (qty) => {
    if (Number(qty || 0) === 0) {
      return "Out of Stock";
    }
    return `${qty} left`;
  };

  const getLowStockHeadingClass = () => {
    if (lowStockCount > 0) {
      return "fw-bold m-0 text-danger";
    }
    return "fw-bold m-0 text-success";
  };

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => order.status && order.status.toLowerCase() === "pending").length;
  const completedOrders = orders.filter(order => order.status && (order.status.toLowerCase() === "completed" || order.status.toLowerCase() === "delivered")).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const expiredList = updatedMedicines.filter((item) => {
    if (!item.expiryDate) return false;
    const cleanDateStr = item.expiryDate.slice(0, 10);
    const [year, month, day] = cleanDateStr.split("-").map(Number);
    const expDate = new Date(year, month - 1, day);
    expDate.setHours(0, 0, 0, 0);
    return expDate < today;
  });

  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(today.getDate() + 30);
  thirtyDaysLater.setHours(0, 0, 0, 0);

  const expiringSoonList = updatedMedicines.filter((item) => {
    if (!item.expiryDate) return false;
    const cleanDateStr = item.expiryDate.slice(0, 10);
    const [year, month, day] = cleanDateStr.split("-").map(Number);
    const expDate = new Date(year, month - 1, day);
    expDate.setHours(0, 0, 0, 0);
    return expDate >= today && expDate <= thirtyDaysLater;
  });
  const expiryCount = expiringSoonList.length;

  const handleToggleSupplierStatus = (id) => {
    const updated = suppliers.map((sup) => {
      if (sup.id === id) {
        let nextStatus = "Reviewed";
        if (sup.status === "Reviewed") {
          nextStatus = "Awaiting confirmation";
        }
        return { ...sup, status: nextStatus };
      }
      return sup;
    });
    setSuppliers(updated);
  };

  const handleReorderClick = () => {
    toast.info("Reorder request has been sent for low stock items!");
    document.getElementById("medicines")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleExpiryDetailsClick = () => {
    toast.warning(`Total ${expiryCount} products are expiring soon.`);
    document.getElementById("medicines")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleReviewOrdersClick = () => {
    const reviewedList = suppliers.map((sup) => {
      return { ...sup, status: "Reviewed" };
    });
    setSuppliers(reviewedList);
    toast.success("Supplier updates have been successfully reviewed!");
  };

  const renderLowStockContent = () => {
    if (lowStockList.length > 0) {
      return (
        <ul className="list-unstyled mb-3">
          {lowStockList.slice(0, 4).map((item, idx) => (
            <li key={idx} className="d-flex justify-content-between small py-1 border-bottom">
              <span>{item.name}</span>
              <span className="text-danger fw-semibold">{getLowStockText(item.remainingQty)}</span>
            </li>
          ))}
        </ul>
      );
    }
    return <small className="text-success">All items are sufficiently stocked!</small>;
  };

  const renderExpiringSoonContent = () => {
    if (expiringSoonList.length > 0) {
      return (
        <ul className="list-unstyled mb-3">
          {expiringSoonList.slice(0, 3).map((item, idx) => {
            let dateLabel = "";
            if (item.expiryDate) {
              dateLabel = item.expiryDate.slice(0, 10);
            }
            return (
              <li key={idx} className="d-flex justify-content-between small py-1 border-bottom">
                <span>{item.name}</span>
                <span className="text-danger fw-semibold">{dateLabel}</span>
              </li>
            );
          })}
        </ul>
      );
    }
    return <small className="text-success">No products expiring soon!</small>;
  };

  const renderExpiredBadge = (isExpired) => {
    if (isExpired) {
      return <span className="badge bg-danger">Expired</span>;
    }
    return null;
  };

  const renderExpiredNote = (isExpired) => {
    if (isExpired) {
      return " (Expired!)";
    }
    return "";
  };

  const renderOutOfStockBadge = (remainingQty) => {
    if (remainingQty === 0) {
      return <span className="text-danger fw-bold">(Out of Stock)</span>;
    }
    return null;
  };

  return (
    <div className="retailer-page">
      <aside className="retailer-sidebar">
        <h2>💊 MediCare</h2>
        <p className="sidebar-label">RETAILER PANEL</p>
      
        <Link to="/retailerhome">💊 Medicines</Link>
        <Link to={"/seecomplain"}>💬 See Complain</Link>
        <Link to="/seeorder">📦 Customer Orders</Link>

        <div className="sidebar-bottom">
          <span>Retailer Account</span>
          <small>Manage your pharmacy</small>
        </div>
      </aside>

      <div className="bg-light min-vh-100 w-100">
        <nav className="navbar navbar-expand-lg navbar-dark bg-success px-4 shadow-sm">
          <a className="navbar-brand fw-bold" href="/">
            Retailer Portal - Pharmacy Store
          </a>
          <div className="d-flex align-items-center gap-3 ms-auto">
            <button
              onClick={() => navigate("/")}
              className="btn btn-outline-light btn-sm">
              Logout
            </button>
          </div>
        </nav>

        <div className="container py-4">
          
          <div className="row mb-4">
            <div className="col-lg-3 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>💊</span>
                  <span className="text-muted small fw-semibold">Total Products</span>
                </div>
                <h3 className="fw-bold text-dark m-0">{totalProductsCount}</h3>
              </div>
            </div>

            <div className="col-lg-3 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>📦</span>
                  <span className="text-muted small fw-semibold">Total Stock Qty</span>
                </div>
                <h3 className="fw-bold text-dark m-0">{totalStockQty}</h3>
              </div>
            </div>

            <div className="col-lg-3 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>💰</span>
                  <span className="text-muted small fw-semibold">Inventory Value</span>
                </div>
                <h3 className="fw-bold text-dark m-0">Rs. {totalInventoryValue.toLocaleString()}</h3>
              </div>
            </div>

            <div className="col-lg-3 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>⚠️</span>
                  <span className="text-muted small fw-semibold">Low Stock Products</span>
                </div>
                <h3 className={getLowStockHeadingClass()}>
                  {lowStockCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 border-start border-primary border-4">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>📦</span>
                  <span className="text-muted small fw-semibold">Total Orders</span>
                </div>
                <h3 className="fw-bold text-dark m-0">{totalOrders}</h3>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 border-start border-warning border-4">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>⏳</span>
                  <span className="text-muted small fw-semibold">Pending Orders</span>
                </div>
                <h3 className="fw-bold text-dark m-0">{pendingOrders}</h3>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 border-start border-success border-4">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span style={{ fontSize: "20px" }}>✅</span>
                  <span className="text-muted small fw-semibold">Completed Orders</span>
                </div>
                <h3 className="fw-bold text-dark m-0">{completedOrders}</h3>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            
            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span>⚠️</span>
                    <div>
                      <h6 className="fw-bold m-0">Low Stock Medicines</h6>
                      <small className="text-muted">{lowStockCount} items below threshold</small>
                    </div>
                  </div>
                  <hr />
                  {renderLowStockContent()}
                </div>
                <button 
                  onClick={handleReorderClick}
                  className="btn btn-warning text-white fw-bold w-100 btn-sm">
                  Reorder Now →
                </button>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span>⏰</span>
                    <div>
                      <h6 className="fw-bold m-0">Expiry Alerts</h6>
                      <small className="text-muted">Expiring in next 30 days</small>
                    </div>
                  </div>
                  <hr />
                  <h2 className="fw-bold text-dark">{expiryCount}</h2>
                  <p className="text-muted small">
                    products expiring soon ({expiredList.length} already expired)
                  </p>
                  
                  {renderExpiringSoonContent()}
                </div>
                <button 
                  onClick={handleExpiryDetailsClick}
                  className="btn btn-danger fw-bold w-100 btn-sm mt-3">
                  View Details →
                </button>
              </div>
            </div>

            <div className="col-lg-4 col-md-6 mb-3">
              <div className="card shadow-sm border-0 rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span>🚚</span>
                    <div>
                      <h6 className="fw-bold m-0">Supplier Updates</h6>
                      <small className="text-muted">Action required</small>
                    </div>
                  </div>
                  <hr />
                  <ul className="list-unstyled mb-3">
                    {suppliers.map((sup) => (
                      <li
                        key={sup.id}
                        onClick={() => handleToggleSupplierStatus(sup.id)}
                        className="d-flex justify-content-between small py-1 border-bottom"
                        style={{ cursor: "pointer" }}
                      >
                        <span className="fw-semibold">{sup.name}</span>
                        <span className="text-muted">{sup.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button 
                  onClick={handleReviewOrdersClick}
                  className="btn btn-primary fw-bold w-100 btn-sm">
                  Review Orders →
                </button>
              </div>
            </div>

          </div>

          <div className="card shadow-sm border-0 p-4 mb-5 rounded-3">
            <h4 className="fw-bold text-success mb-3">Add New Medicine</h4>
            <form>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Medicine Name:</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Enter medicine name"
                    value={name}
                    onChange={handleChange} />
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Category:</label>
                  <input
                    type="text"
                    name="category"
                    className="form-control"
                    placeholder="Tablet, Syrup, etc."
                    value={category}
                    onChange={handleChange}/>
                </div>

                 <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Description:</label>
                  <input
                    type="text"
                    name="description"
                    className="form-control"
                    placeholder="Short details about medicine"
                    value={description}
                    onChange={handleChange} />
                </div>

                 <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Price: (Rs.)</label>
                  <input
                    type="number"
                    name="price"
                    className="form-control"
                    placeholder="0.00"
                    value={price}
                    onChange={handleChange}/>
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Quantity:</label>
                  <input
                    type="number"
                    name="quantity"
                    className="form-control"
                    placeholder="Available stock"
                    value={quantity}
                    onChange={handleChange}/>
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Expiry Date:</label>
                  <input
                    type="date"
                    name="expiryDate"
                    className="form-control"
                    value={expiryDate}
                    onChange={handleChange}/>
                </div>

                <div className="col-md-4 mb-3">
                  <label className="form-label fw-semibold small">Manufacturer</label>
                  <input
                    type="text"
                    name="manufacturer"
                    className="form-control"
                    placeholder="Company name"
                    value={manufacturer}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-8 mb-3">
                  <label className="form-label fw-semibold small">Image URL (Optional)</label>
                  <input
                    type="text"
                    name="image"
                    className="form-control"
                    placeholder="https://example.com/image.jpg"
                    value={image}
                    onChange={handleChange}/>
                </div>
              </div>
              <button type="button" className="btn btn-success mt-2 px-4 fw-bold"
                onClick={handlesubmit}>
                Add Medicine
              </button>
            </form>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2" id="medicines">
            <h3 className="fw-bold text-dark m-0">Manage Inventory</h3>
           <div style={{ width: "300px" }}>
           <input
             type="text"
             className="form-control"
             placeholder="🔍 Search medicine..."
             value={search}
             onChange={handleSearchChange}
           />
         </div>
         </div>

        <div className="row">
          {filteredMedicines.map((item) => {
            let isExpired = false;
            if (item.expiryDate) {
              const cleanDateStr = item.expiryDate.slice(0, 10);
              const [year, month, day] = cleanDateStr.split("-").map(Number);
              const expDate = new Date(year, month - 1, day);
              expDate.setHours(0, 0, 0, 0);
              isExpired = expDate < today;
            }

            let cardClass = "card h-100 shadow-sm border-0 rounded-3";
            if (isExpired) {
              cardClass = "card h-100 shadow-sm border-0 rounded-3 border border-danger";
            }

            let expiryClass = "card-text small mb-1 text-muted";
            if (isExpired) {
              expiryClass = "card-text small mb-1 text-danger fw-bold";
            }

            let formattedExpiry = "N/A";
            if (item.expiryDate) {
              formattedExpiry = item.expiryDate.slice(0, 10);
            }
            
            return (
              <div
                className="col-lg-3 col-md-4 col-sm-6 mb-4"
                key={item._id || item.id}>
                <div className={cardClass}>
                  <div className="card-body d-flex flex-column">
                    
                    <div className="d-flex justify-content-between align-items-center">
                      <h5 className="card-title text-success fw-bold m-0">{item.name}</h5>
                      {renderExpiredBadge(isExpired)}
                    </div>

                    <p className="card-text text-muted small mb-1 mt-2">
                      <strong>Category:</strong> {item.category}
                    </p>
                    <p className="card-text text-muted small mb-1">
                      <strong>Manufacturer:</strong> {item.manufacturer}
                    </p>
                    <p className="card-text text-muted small mb-1">
                      <strong>Description:</strong> {item.description}
                    </p>
                    
                    <p className={expiryClass}>
                      <strong>Expiry:</strong> {formattedExpiry} 
                      {renderExpiredNote(isExpired)}
                    </p>

                    <p className="card-text text-muted small mb-2">
                      <strong>Qty:</strong> {item.remainingQty} {renderOutOfStockBadge(item.remainingQty)}
                    </p>
                    <h6 className="card-text fw-bold text-dark mb-3">
                      Rs. {item.price}
                    </h6>
                    <button
                      onClick={() => deleteMedicine(item._id)}
                      className="btn btn-danger btn-sm mt-auto w-100 fw-semibold">
                      Delete Medicine
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
   </div>
  );
}

export default RetailerHome;
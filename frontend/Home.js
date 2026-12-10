import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";
import Complain from "./Complain";
import "./Home.css";

function MyOrders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://localhost:5000/myorders")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setOrders(res.data);
        } else if (res.data && Array.isArray(res.data.orders)) {
          setOrders(res.data.orders);
        } else {
          setOrders([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching orders:", err);
        toast.error("Failed to load your orders");
        setLoading(false);
      });
  }, []);

  const handleDeleteOrder = (orderId) => {
    axios
      .delete(`http://localhost:5000/order/${orderId}`)
      .then((res) => {
        toast.success(res.data);
        setOrders(orders.filter((order) => order._id !== orderId));
      })
      .catch((err) => {
        let errorMsg = "Failed to delete order";
        if (err.response && err.response.data) {
          errorMsg = err.response.data;
        }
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

  const renderEmptyOrders = () => {
    return (
      <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-3">
        <h4 className="fw-bold text-dark mb-2">No Orders Found</h4>
        <p className="text-muted mb-3">You haven't placed any orders yet.</p>
        <Link
          to="/customerdashboard"
          className="btn btn-success fw-bold mx-auto"
          style={{ width: "200px" }}
        >
          Start Shopping
        </Link>
      </div>
    );
  };

  const renderDeleteOrderButton = (isCompleted, orderId) => {
    if (!isCompleted) {
      return (
        <button
          className="btn btn-danger btn-sm fw-semibold px-3"
          onClick={() => handleDeleteOrder(orderId)}
        >
          Delete Order
        </button>
      );
    }
    return null;
  };

  const renderOrdersContent = () => {
    if (orders.length === 0) {
      return renderEmptyOrders();
    }

    return (
      <div className="row g-4">
        {orders.map((order, index) => {
          const isCompleted = order.status === "Completed";
          let statusBadgeClass = "badge bg-warning text-dark px-3 py-2";
          if (isCompleted) {
            statusBadgeClass = "badge bg-success px-3 py-2";
          }

          let statusText = "Pending";
          if (order.status) {
            statusText = order.status;
          }

          let paymentText = "COD";
          if (order.paymentMethod) {
            paymentText = order.paymentMethod.toUpperCase();
          }

          let orderMedicines = [];
          if (Array.isArray(order.medicines)) {
            orderMedicines = order.medicines;
          }

          return (
            <div className="col-12" key={order._id || index}>
              <div className="card shadow-sm border-0 rounded-3 p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                  <div>
                    <span className="text-muted small">Order ID: </span>
                    <strong className="text-secondary">{order._id}</strong>
                  </div>
                  <div className="d-flex gap-2 align-items-center">
                    <span className={statusBadgeClass}>{statusText}</span>

                    <span className="badge bg-success px-3 py-2">
                      {paymentText}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <h6 className="fw-bold text-dark mb-1">Shipping Details:</h6>
                  <p className="text-muted small mb-0">
                    <strong>
                      {order.shippingDetails && order.shippingDetails.fullName}
                    </strong>{" "}
                    ({order.shippingDetails && order.shippingDetails.phone}) —{" "}
                    {order.shippingDetails && order.shippingDetails.address},{" "}
                    {order.shippingDetails && order.shippingDetails.city}
                  </p>
                </div>

                <div className="mb-3">
                  <h6 className="fw-bold text-dark mb-2">Ordered Items:</h6>
                  <div className="bg-light p-3 rounded-3">
                    {orderMedicines.map((med, idx) => (
                      <div
                        key={idx}
                        className="d-flex justify-content-between align-items-center mb-1 text-muted small"
                      >
                        <span>
                          {med.medicineName} (x{med.quantity})
                        </span>
                        <strong className="text-dark">
                          Rs. {med.price * med.quantity}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                  <div>
                    <span className="text-muted fw-bold">Total Payable: </span>
                    <span className="fw-bold text-success fs-5">
                      Rs. {order.totalAmount}
                    </span>
                  </div>

                  {renderDeleteOrderButton(isCompleted, order._id)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-success mb-1">📦 My Orders</h2>
            <p className="text-muted small mb-0">
              View the history of all your placed medicine orders.
            </p>
          </div>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={onBack}
          >
            Back
          </button>
        </div>

        {renderOrdersContent()}
      </div>
    </div>
  );
}

function Home() {
  const [activeTab, setActiveTab] = useState("home");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Products");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/allmedicine")
      .then((res) => {
        setProducts(res.data);
      })
      .catch((err) => {
        toast.error(err);
      });
  }, []);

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

  const categoryNames = Array.from(
    new Set(
      products
        .map((p) => p.category)
        .filter((catName) => Boolean(catName))
    )
  );

  const dynamicCategories = categoryNames.map((catName) => {
    const matchingProd = products.find((p) => p.category === catName);
    let catImage = "";
    if (
      matchingProd &&
      matchingProd.image &&
      matchingProd.image.trim() !== ""
    ) {
      catImage = matchingProd.image;
    } else if (matchingProd) {
      catImage = getImage(matchingProd.name);
    } else {
      catImage = getImage("");
    }

    return {
      name: catName,
      icon: "💊",
      image: catImage,
    };
  });

  const filteredProducts = products.filter((product) => {
    const nameMatches = product.name
      .toLowerCase()
      .includes(search.toLowerCase());
    let categoryTextMatches = false;
    if (product.category) {
      categoryTextMatches = product.category
        .toLowerCase()
        .includes(search.toLowerCase());
    }
    const matchesSearch = nameMatches || categoryTextMatches;

    let matchesCategory = false;
    if (selectedCategory === "All Products") {
      matchesCategory = true;
    } else if (product.category === selectedCategory) {
      matchesCategory = true;
    }

    const matchesPrice = product.price <= maxPrice;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All Products");
    setMaxPrice(5000);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  const renderComplainTab = () => {
    if (activeTab === "complain") {
      return <Complain onBack={() => setActiveTab("home")} />;
    }
    return null;
  };

  const renderMyOrdersTab = () => {
    if (activeTab === "myorders") {
      return <MyOrders onBack={() => setActiveTab("home")} />;
    }
    return null;
  };

  const renderProductBadge = (badge) => {
    if (badge) {
      return <span className="product-badge">{badge}</span>;
    }
    return null;
  };

  const renderOldPrice = (oldPrice) => {
    if (oldPrice) {
      return <del>Rs. {oldPrice.toLocaleString("en-PK")}</del>;
    }
    return null;
  };

  const renderSubscribeMessage = () => {
    if (subscribed) {
      return (
        <p className="subscribe-success">
          Thank you! Your subscription has been recorded for this session.
        </p>
      );
    }
    return null;
  };

  const renderProductsList = () => {
    if (filteredProducts.length > 0) {
      return filteredProducts.map((product) => {
        let imgSrc = getImage(product.name);
        if (product.image && product.image.trim() !== "") {
          imgSrc = product.image;
        }

        let categoryLabel = "General";
        if (product.category) {
          categoryLabel = product.category;
        }

        let priceText = "";
        if (typeof product.price === "number") {
          priceText = product.price.toLocaleString("en-PK");
        } else if (product.price) {
          priceText = product.price;
        }

        return (
          <article className="product-card" key={product._id || product.id}>
            <div
              className="product-image-wrap"
              style={{ backgroundColor: "#ffffff", padding: "8px" }}
            >
              <img
                src={imgSrc}
                alt={product.name}
                style={{
                  height: "180px",
                  width: "100%",
                  objectFit: "contain",
                }}
              />

              {renderProductBadge(product.badge)}
            </div>

            <div className="product-info">
              <span className="product-category">{categoryLabel}</span>
              <h3>{product.name}</h3>
              <p>{product.description}</p>

              <div className="product-price">
                <strong>Rs. {priceText}</strong>
                {renderOldPrice(product.oldPrice)}
              </div>

              <Link to="/customerdashboard" className="view-details-btn">
                View Details <span>→</span>
              </Link>
            </div>
          </article>
        );
      });
    }

    return (
      <div className="no-products">
        <span>⌕</span>
        <h3>No products found</h3>
        <p>Try changing your search or filters.</p>
        <button
          type="button"
          className="primary-btn"
          onClick={resetFilters}
        >
          Show All Products
        </button>
      </div>
    );
  };

  const renderHomeMainSection = () => {
    if (activeTab !== "home") {
      return null;
    }

    return (
      <>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="hero-label">YOUR HEALTH, OUR PRIORITY</span>
            <h1>
              Better Health Starts
              <br />
              <span>With Better Care.</span>
            </h1>
            <p>
              Discover everyday healthcare essentials, wellness products and
              personal care items for you and your family.
            </p>

            <div className="hero-buttons">
              <a href="#products" className="primary-btn">
                Explore Products <span>→</span>
              </a>
              <a href="#categories" className="secondary-btn">
                Browse Categories
              </a>
            </div>

            <div className="hero-trust">
              <span>✓ Quality Products</span>
              <span>✓ Customer Care</span>
              <span>✓ Health First</span>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=1100&q=85"
              alt="Pharmacy healthcare products"
            />
            <div className="hero-image-card">
              <span className="hero-card-icon">✚</span>
              <div>
                <strong>Your Health Matters</strong>
                <p>Care you can count on</p>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="benefit-item">
            <span className="benefit-icon">✚</span>
            <div>
              <h3>Healthcare Essentials</h3>
              <p>Products for everyday needs</p>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">♡</span>
            <div>
              <h3>Customer First</h3>
              <p>Your care comes first</p>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">✓</span>
            <div>
              <h3>Quality Focused</h3>
              <p>Carefully selected products</p>
            </div>
          </div>

          <div className="benefit-item">
            <span className="benefit-icon">☏</span>
            <div>
              <h3>Here to Help</h3>
              <p>Support for your questions</p>
            </div>
          </div>
        </section>

        <section
          className="categories-section section-container"
          id="categories"
        >
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">EXPLORE OUR RANGE</span>
              <h2>Shop by Category</h2>
              <p>Find healthcare essentials for your everyday needs.</p>
            </div>
          </div>

          <div className="category-grid">
            {dynamicCategories.map((cat) => {
              let cardClassName = "category-card";
              if (selectedCategory === cat.name) {
                cardClassName = "category-card active";
              }

              return (
                <button
                  type="button"
                  key={cat.name}
                  className={cardClassName}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    document
                      .getElementById("products")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <div
                    className="category-img-wrap"
                    style={{ backgroundColor: "#ffffff", padding: "8px" }}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      style={{
                        height: "160px",
                        width: "100%",
                        objectFit: "contain",
                      }}
                    />
                    <span className="category-floating-icon">{cat.icon}</span>
                  </div>
                  <div className="category-details">
                    <h3>{cat.name}</h3>
                    <span className="category-arrow">↗</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section
          className="products-section section-container"
          id="products"
        >
          <div className="section-heading products-heading">
            <div>
              <span className="section-eyebrow">
                OUR PHARMACY COLLECTION
              </span>
              <h2>Featured Products</h2>
              <p>
                Explore our selection of healthcare and wellness essentials.
              </p>
            </div>
            <span className="product-count">
              {filteredProducts.length} products found
            </span>
          </div>

          <div className="filter-panel">
            <div className="filter-category">
              <label htmlFor="category-filter">Category</label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All Products">All Products</option>
                {dynamicCategories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="price-filter">
              <label htmlFor="price-filter">
                Maximum Price: Rs. {maxPrice.toLocaleString("en-PK")}
              </label>
              <input
                id="price-filter"
                type="range"
                min="300"
                max="5000"
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </div>

            <button
              type="button"
              className="reset-btn"
              onClick={resetFilters}
            >
              Reset Filters ↺
            </button>
          </div>

          <div className="product-grid">{renderProductsList()}</div>
        </section>

        <section className="wellness-banner">
          <div className="wellness-content">
            <span className="section-eyebrow">
              MAKE YOUR WELLNESS A PRIORITY
            </span>
            <h2>Small Steps Today, Healthier Tomorrows.</h2>
            <p>
              Build healthy habits and find the everyday essentials that
              support your wellbeing.
            </p>
            <a href="#products" className="wellness-btn">
              Explore Wellness <span>→</span>
            </a>
          </div>

          <div className="wellness-image">
            <img
              src="https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=80"
              alt="Healthy lifestyle and fresh ingredients"
            />
          </div>
        </section>

        <section
          className="health-section section-container"
          id="health-tips"
        >
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">HEALTH & WELLNESS</span>
              <h2>Simple Ways to Care for Yourself</h2>
              <p>Everyday habits that can help support your wellbeing.</p>
            </div>
          </div>

          <div className="health-grid">
            <article className="health-card">
              <img
                src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=700&q=80"
                alt="Relaxing wellness routine"
              />
              <div className="health-card-content">
                <span>WELLNESS</span>
                <h3>Make Time for Self-Care</h3>
                <p>
                  Create a balanced routine with rest, movement and time for
                  activities you enjoy.
                </p>
              </div>
            </article>

            <article className="health-card">
              <img
                src="https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&w=700&q=80"
                alt="Fresh healthy food"
              />
              <div className="health-card-content">
                <span>NUTRITION</span>
                <h3>Choose Balanced Meals</h3>
                <p>
                  Include a variety of fruits, vegetables and nutritious foods
                  in your everyday meals.
                </p>
              </div>
            </article>

            <article className="health-card">
              <img
                src="https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=700&q=80"
                alt="Person exercising outdoors"
              />
              <div className="health-card-content">
                <span>ACTIVE LIVING</span>
                <h3>Keep Your Body Moving</h3>
                <p>
                  Find enjoyable ways to stay active and make movement part of
                  your routine.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="newsletter-section">
          <div>
            <span className="section-eyebrow">STAY CONNECTED</span>
            <h2>Health Updates, Delivered.</h2>
            <p>Subscribe to receive pharmacy news and wellness tips.</p>
          </div>

          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
              required
            />
            <button type="submit">Subscribe →</button>
            {renderSubscribeMessage()}
          </form>
        </section>

        <footer className="main-footer" id="about">
          <div className="footer-grid">
            <div className="footer-about">
              <Link to="/" className="brand-logo footer-logo">
                <span className="brand-icon">✚</span>
                <span>
                  <strong>MediCare</strong>
                  <small>PHARMACY</small>
                </span>
              </Link>

              <p>
                Your trusted destination for everyday healthcare, personal
                care and wellness essentials.
              </p>
            </div>

            <div className="footer-column">
              <h3>Quick Links</h3>
              <a href="#home">Home</a>
              <a href="#categories">Categories</a>
              <a href="#products">Products</a>
              <a href="#health-tips">Health Tips</a>
            </div>

            <div className="footer-column">
              <h3>Customer</h3>
              <Link to="/customerdashboard">Customer Dashboard</Link>
              <a href="#products">Browse Products</a>
              <a href="#about">About Us</a>
            </div>

            <div className="footer-column">
              <h3>Contact Us</h3>
              <p>✉ support@medicare.example</p>
              <p>☏ Contact your local pharmacy</p>
              <p>⌖ Pakistan</p>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © {new Date().getFullYear()} MediCare Pharmacy. All rights reserved.
            </p>
            <p>Your Health, Our Priority.</p>
          </div>
        </footer>
      </>
    );
  };

  return (
    <div className="home-page">
      <div className="sticky-header-container">
        <header className="main-header">
          <Link
            to="/"
            className="brand-logo"
            onClick={() => setActiveTab("home")}
          >
            <span className="brand-icon">✚</span>
            <span>
              <strong>MediCare</strong>
              <small>PHARMACY</small>
            </span>
          </Link>

          <div className="header-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search medicines, vitamins, skincare..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveTab("home");
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>

          <nav className="main-nav">
            <a href="#home" onClick={() => setActiveTab("home")}>
              Home
            </a>
            <a href="#categories" onClick={() => setActiveTab("home")}>
              Categories
            </a>
            <Link to="/customerdashboard">💊 Products</Link>
            <span
              style={{ cursor: "pointer" }}
              onClick={() => setActiveTab("myorders")}
            >
              📦 My Orders
            </span>
            <span
              style={{ cursor: "pointer" }}
              onClick={() => setActiveTab("complain")}
            >
              💬 Complain
            </span>
            <Link to="/cart" className="cart-btn">
              🛒 Cart
            </Link>
          </nav>
        </header>
      </div>

      {renderComplainTab()}
      {renderMyOrdersTab()}
      {renderHomeMainSection()}
    </div>
  );
}

export default Home;
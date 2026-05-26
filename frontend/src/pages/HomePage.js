import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (source && destination) {
      navigate(`/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${date}`);
    }
  };

  const popularRoutes = [
    { from: 'New Delhi', to: 'Mumbai Central', icon: '🏙️' },
    { from: 'Mumbai Central', to: 'Kolkata', icon: '🌆' },
    { from: 'Chennai Central', to: 'New Delhi', icon: '🏛️' },
    { from: 'Bangalore', to: 'Chennai Central', icon: '🌇' },
    { from: 'Howrah', to: 'New Delhi', icon: '🌉' },
    { from: 'New Delhi', to: 'Amritsar', icon: '🕌' },
  ];

  const features = [
    { icon: '🔍', title: 'Easy Search', desc: 'Find trains between any two stations instantly' },
    { icon: '💺', title: 'Seat Selection', desc: 'Choose your preferred seat with interactive map' },
    { icon: '🔒', title: 'Secure Payment', desc: 'Multiple payment options with bank-grade security' },
    { icon: '📧', title: 'Instant Confirmation', desc: 'Get e-ticket and confirmation email immediately' },
    { icon: '📋', title: 'PNR Tracking', desc: 'Track your booking status anytime, anywhere' },
    { icon: '↩️', title: 'Easy Cancellation', desc: 'Cancel tickets and get refund hassle-free' },
  ];

  const stats = [
    { value: '500+', label: 'Trains', icon: '🚂' },
    { value: '1000+', label: 'Routes', icon: '🗺️' },
    { value: '50K+', label: 'Happy Travelers', icon: '😊' },
    { value: '99.9%', label: 'Uptime', icon: '⚡' },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">🚂 India's Trusted Railway Booking Platform</div>
          <h1 className="hero-title">
            Book Train Tickets
            <span className="hero-highlight"> Instantly</span>
          </h1>
          <p className="hero-subtitle">
            Search, compare, and book train tickets across India. Fast, secure, and reliable.
          </p>

          {/* Search Form */}
          <div className="search-card">
            <h2 className="search-title">🔍 Search Trains</h2>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-fields">
                <div className="search-field">
                  <label>🚉 From</label>
                  <input
                    type="text"
                    placeholder="Enter source station"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    required
                    className="search-input"
                    list="stations-from"
                  />
                  <datalist id="stations-from">
                    <option value="New Delhi" />
                    <option value="Mumbai Central" />
                    <option value="Mumbai CST" />
                    <option value="Kolkata" />
                    <option value="Howrah" />
                    <option value="Chennai Central" />
                    <option value="Bangalore" />
                    <option value="Hyderabad" />
                    <option value="Pune" />
                    <option value="Amritsar" />
                    <option value="Trivandrum" />
                    <option value="Bhopal" />
                  </datalist>
                </div>

                <button
                  type="button"
                  className="swap-btn"
                  onClick={() => { const t = source; setSource(destination); setDestination(t); }}
                  title="Swap stations"
                >
                  ⇄
                </button>

                <div className="search-field">
                  <label>🏁 To</label>
                  <input
                    type="text"
                    placeholder="Enter destination station"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    required
                    className="search-input"
                    list="stations-to"
                  />
                  <datalist id="stations-to">
                    <option value="New Delhi" />
                    <option value="Mumbai Central" />
                    <option value="Mumbai CST" />
                    <option value="Kolkata" />
                    <option value="Howrah" />
                    <option value="Chennai Central" />
                    <option value="Bangalore" />
                    <option value="Hyderabad" />
                    <option value="Pune" />
                    <option value="Amritsar" />
                    <option value="Trivandrum" />
                    <option value="Bhopal" />
                  </datalist>
                </div>

                <div className="search-field">
                  <label>📅 Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="search-input"
                  />
                </div>
              </div>

              <button type="submit" className="search-btn">
                🔍 Search Trains
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="stats-container">
          {stats.map((stat, i) => (
            <div key={i} className="stat-item">
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Routes */}
      <section className="section popular-routes-section">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">🗺️ Popular Routes</h2>
            <p className="section-subtitle">Most booked train routes across India</p>
          </div>
          <div className="routes-grid">
            {popularRoutes.map((route, i) => (
              <div
                key={i}
                className="route-card"
                onClick={() => navigate(`/trains/search?source=${encodeURIComponent(route.from)}&destination=${encodeURIComponent(route.to)}`)}
              >
                <div className="route-icon">{route.icon}</div>
                <div className="route-info">
                  <div className="route-from">{route.from}</div>
                  <div className="route-arrow">→</div>
                  <div className="route-to">{route.to}</div>
                </div>
                <div className="route-search">Search →</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section features-section">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">✨ Why Choose TrainBook?</h2>
            <p className="section-subtitle">Everything you need for a seamless travel experience</p>
          </div>
          <div className="features-grid">
            {features.map((feature, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section how-it-works">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">🎯 How It Works</h2>
            <p className="section-subtitle">Book your train ticket in 4 simple steps</p>
          </div>
          <div className="steps-container">
            {[
              { step: '01', icon: '🔍', title: 'Search', desc: 'Enter source, destination and travel date' },
              { step: '02', icon: '🚂', title: 'Select Train', desc: 'Choose from available trains and seats' },
              { step: '03', icon: '💳', title: 'Pay Securely', desc: 'Complete payment via multiple options' },
              { step: '04', icon: '🎫', title: 'Get E-Ticket', desc: 'Receive PNR and e-ticket via email' },
            ].map((step, i) => (
              <div key={i} className="step-item">
                <div className="step-number">{step.step}</div>
                <div className="step-icon">{step.icon}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
                {i < 3 && <div className="step-connector">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Book Your Journey?</h2>
          <p>Join thousands of travelers who trust TrainBook for their railway reservations</p>
          <div className="cta-buttons">
            <button className="btn btn-white btn-lg" onClick={() => navigate('/trains/search')}>
              🔍 Search Trains
            </button>
            <button className="btn btn-outline-white btn-lg" onClick={() => navigate('/register')}>
              📝 Register Free
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">🚂 TrainBook</span>
            <p>India's trusted railway reservation platform</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Quick Links</h4>
              <a href="/trains/search">Search Trains</a>
              <a href="/pnr-status">PNR Status</a>
              <a href="/booking-history">My Bookings</a>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <button type="button" className="footer-link" onClick={(e) => e.preventDefault()}>Help Center</button>
              <button type="button" className="footer-link" onClick={(e) => e.preventDefault()}>Contact Us</button>
              <button type="button" className="footer-link" onClick={(e) => e.preventDefault()}>Refund Policy</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 TrainBook. All rights reserved. | Built with ❤️ for Indian Railways</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getTrainById, getTrainSeats } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './TrainDetailsPage.css';

const TrainDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [train, setTrain] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    const fetchTrainDetails = async () => {
      setLoading(true);
      try {
        const [trainRes, seatsRes] = await Promise.all([
          getTrainById(id),
          getTrainSeats(id)
        ]);
        setTrain(trainRes.data);
        setSeats(seatsRes.data || []);
      } catch (error) {
        toast.error('Failed to load train details');
        navigate('/trains/search');
      } finally {
        setLoading(false);
      }
    };

    fetchTrainDetails();
  }, [id, navigate]);
  const handleBookNow = () => {
    if (!isAuthenticated()) {
      toast.info('Please login to book tickets');
      navigate('/login', { state: { from: { pathname: `/booking/${id}` } } });
      return;
    }
    navigate(`/booking/${id}`);
  };

  const getSeatsByCoach = () => {
    const coaches = {};
    seats.forEach(seat => {
      if (!coaches[seat.coach]) coaches[seat.coach] = [];
      coaches[seat.coach].push(seat);
    });
    return coaches;
  };

  const getSeatStatusColor = (status) => {
    const colors = {
      AVAILABLE: '#4caf50',
      BOOKED: '#f44336',
      RAC: '#ff9800',
      WAITING: '#9c27b0',
    };
    return colors[status] || '#999';
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p>Loading train details...</p>
      </div>
    );
  }

  if (!train) return null;

  const coachSeats = getSeatsByCoach();
  const availableCount = seats.filter(s => s.status === 'AVAILABLE').length;

  return (
    <div className="train-details-page">
      {/* Hero */}
      <div className="details-hero">
        <div className="details-hero-bg"></div>
        <div className="details-hero-content">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <div className="train-hero-info">
            <div>
              <span className="train-hero-number">#{train.trainNumber}</span>
              <h1 className="train-hero-name">{train.trainName}</h1>
              <span className="train-hero-type">{train.trainType}</span>
            </div>
            <div className="train-hero-fare">
              <div className="fare-amount">₹{train.farePerSeat}</div>
              <div className="fare-label">per seat</div>
            </div>
          </div>

          {/* Route Display */}
          <div className="hero-route">
            <div className="hero-station">
              <div className="hero-time">{train.departureTime}</div>
              <div className="hero-station-name">{train.sourceStation}</div>
            </div>
            <div className="hero-route-line">
              <div className="hero-dot"></div>
              <div className="hero-track">
                <span className="hero-duration">🕐 {train.journeyDuration}</span>
              </div>
              <div className="hero-dot"></div>
              <div className="hero-train-emoji">🚂</div>
            </div>
            <div className="hero-station text-right">
              <div className="hero-time">{train.arrivalTime}</div>
              <div className="hero-station-name">{train.destinationStation}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="details-content">
        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-box">
            <div className="stat-box-icon">💺</div>
            <div className="stat-box-value" style={{ color: '#4caf50' }}>{train.availableSeats}</div>
            <div className="stat-box-label">Available</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-icon">🎫</div>
            <div className="stat-box-value">{train.totalSeats}</div>
            <div className="stat-box-label">Total Seats</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-icon">⏳</div>
            <div className="stat-box-value" style={{ color: '#ff9800' }}>{train.racSeats}</div>
            <div className="stat-box-label">RAC Seats</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-icon">📋</div>
            <div className="stat-box-value" style={{ color: '#9c27b0' }}>{train.waitingListLimit}</div>
            <div className="stat-box-label">Waitlist Limit</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="details-tabs">
          <button
            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            📋 Train Details
          </button>
          <button
            className={`tab-btn ${activeTab === 'seats' ? 'active' : ''}`}
            onClick={() => setActiveTab('seats')}
          >
            💺 Seat Map ({availableCount} available)
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'details' && (
          <div className="tab-content fade-in">
            <div className="details-grid">
              <div className="detail-card">
                <h3>🚂 Train Information</h3>
                <div className="detail-rows">
                  <div className="detail-row">
                    <span>Train Number</span>
                    <span className="detail-value">{train.trainNumber}</span>
                  </div>
                  <div className="detail-row">
                    <span>Train Name</span>
                    <span className="detail-value">{train.trainName}</span>
                  </div>
                  <div className="detail-row">
                    <span>Train Type</span>
                    <span className="detail-value">
                      <span className="type-badge">{train.trainType}</span>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span>Days of Operation</span>
                    <span className="detail-value">{train.daysOfOperation}</span>
                  </div>
                </div>
              </div>

              <div className="detail-card">
                <h3>🗺️ Route Details</h3>
                <div className="detail-rows">
                  <div className="detail-row">
                    <span>Source Station</span>
                    <span className="detail-value">{train.sourceStation}</span>
                  </div>
                  <div className="detail-row">
                    <span>Destination</span>
                    <span className="detail-value">{train.destinationStation}</span>
                  </div>
                  <div className="detail-row">
                    <span>Departure Time</span>
                    <span className="detail-value">{train.departureTime}</span>
                  </div>
                  <div className="detail-row">
                    <span>Arrival Time</span>
                    <span className="detail-value">{train.arrivalTime}</span>
                  </div>
                  <div className="detail-row">
                    <span>Journey Duration</span>
                    <span className="detail-value">{train.journeyDuration}</span>
                  </div>
                </div>
              </div>

              <div className="detail-card">
                <h3>💰 Fare & Availability</h3>
                <div className="detail-rows">
                  <div className="detail-row">
                    <span>Fare Per Seat</span>
                    <span className="detail-value fare-highlight">₹{train.farePerSeat}</span>
                  </div>
                  <div className="detail-row">
                    <span>Available Seats</span>
                    <span className="detail-value" style={{ color: '#4caf50' }}>{train.availableSeats}</span>
                  </div>
                  <div className="detail-row">
                    <span>RAC Seats</span>
                    <span className="detail-value" style={{ color: '#ff9800' }}>{train.racSeats}</span>
                  </div>
                  <div className="detail-row">
                    <span>Waiting List Limit</span>
                    <span className="detail-value">{train.waitingListLimit}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'seats' && (
          <div className="tab-content fade-in">
            {/* Legend */}
            <div className="seat-legend">
              {[
                { status: 'AVAILABLE', label: 'Available', color: '#4caf50' },
                { status: 'BOOKED', label: 'Booked', color: '#f44336' },
                { status: 'RAC', label: 'RAC', color: '#ff9800' },
                { status: 'WAITING', label: 'Waiting', color: '#9c27b0' },
              ].map(item => (
                <div key={item.status} className="legend-item">
                  <div className="legend-dot" style={{ background: item.color }}></div>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Coach Seats */}
            {Object.entries(coachSeats).map(([coach, coachSeatList]) => (
              <div key={coach} className="coach-section">
                <div className="coach-header">
                  <span className="coach-name">Coach {coach}</span>
                  <span className="coach-available">
                    {coachSeatList.filter(s => s.status === 'AVAILABLE').length} available
                  </span>
                </div>
                <div className="seats-grid">
                  {coachSeatList.map(seat => (
                    <div
                      key={seat.id}
                      className="seat-box"
                      style={{ background: getSeatStatusColor(seat.status) }}
                      title={`${seat.seatNumber} - ${seat.berthType} - ${seat.status}`}
                    >
                      <span className="seat-num">{seat.seatNumber.replace(coach, '')}</span>
                      <span className="seat-berth">{seat.berthType?.charAt(0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Book Button */}
        <div className="book-section">
          <div className="book-info">
            <div className="book-fare">₹{train.farePerSeat} <span>per seat</span></div>
            <div className="book-availability">
              {train.availableSeats > 0
                ? `${train.availableSeats} seats available`
                : train.racSeats > 0
                ? 'RAC available'
                : 'Waiting list only'}
            </div>
          </div>
          <button className="btn btn-primary btn-lg book-now-btn" onClick={handleBookNow}>
            🎫 Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainDetailsPage;

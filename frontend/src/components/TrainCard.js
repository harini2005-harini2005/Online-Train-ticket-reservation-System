import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TrainCard.css';

const TrainCard = ({ train }) => {
  const navigate = useNavigate();

  const getTrainTypeColor = (type) => {
    const colors = {
      RAJDHANI: '#c62828',
      SHATABDI: '#1565c0',
      SUPERFAST: '#6a1b9a',
      EXPRESS: '#2e7d32',
      LOCAL: '#e65100',
    };
    return colors[type] || '#1a237e';
  };

  const getAvailabilityStatus = (available, total) => {
    const percent = (available / total) * 100;
    if (percent > 50) return { label: 'Available', class: 'available' };
    if (percent > 20) return { label: 'Filling Fast', class: 'filling' };
    if (percent > 0) return { label: 'Almost Full', class: 'almost-full' };
    return { label: 'Waitlist', class: 'waitlist' };
  };

  const status = getAvailabilityStatus(train.availableSeats, train.totalSeats);

  return (
    <div className="train-card fade-in">
      {/* Header */}
      <div className="train-card-header" style={{ borderLeftColor: getTrainTypeColor(train.trainType) }}>
        <div className="train-info-top">
          <div>
            <span className="train-number">#{train.trainNumber}</span>
            <h3 className="train-name">{train.trainName}</h3>
          </div>
          <div className="train-type-badge" style={{ background: getTrainTypeColor(train.trainType) }}>
            {train.trainType}
          </div>
        </div>
      </div>

      {/* Route */}
      <div className="train-route">
        <div className="station">
          <div className="station-time">{train.departureTime}</div>
          <div className="station-name">{train.sourceStation}</div>
          <div className="station-label">Departure</div>
        </div>

        <div className="route-line">
          <div className="route-dot"></div>
          <div className="route-track">
            <span className="duration-badge">🕐 {train.journeyDuration}</span>
          </div>
          <div className="route-dot"></div>
          <div className="train-icon">🚂</div>
        </div>

        <div className="station text-right">
          <div className="station-time">{train.arrivalTime}</div>
          <div className="station-name">{train.destinationStation}</div>
          <div className="station-label">Arrival</div>
        </div>
      </div>

      {/* Footer */}
      <div className="train-card-footer">
        <div className="train-meta">
          <div className="meta-item">
            <span className="meta-icon">💺</span>
            <div>
              <div className="meta-value">{train.availableSeats}</div>
              <div className="meta-label">Available</div>
            </div>
          </div>
          <div className="meta-item">
            <span className="meta-icon">💰</span>
            <div>
              <div className="meta-value">₹{train.farePerSeat}</div>
              <div className="meta-label">Per Seat</div>
            </div>
          </div>
          <div className="meta-item">
            <span className={`availability-badge ${status.class}`}>
              {status.label}
            </span>
          </div>
        </div>

        <div className="train-actions">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => navigate(`/trains/${train.id}`)}
          >
            View Details
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => navigate(`/booking/${train.id}`)}
            disabled={train.availableSeats === 0 && train.racSeats === 0}
          >
            Book Now →
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainCard;

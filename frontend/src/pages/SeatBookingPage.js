import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getTrainById, getTrainSeats } from '../services/api';
import './SeatBookingPage.css';

const GENDER_OPTIONS = ['MALE', 'FEMALE', 'OTHER'];
const ID_PROOF_OPTIONS = ['AADHAR', 'PAN', 'PASSPORT', 'DRIVING_LICENSE'];
const BERTH_OPTIONS = ['NO_PREFERENCE', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];

const emptyPassenger = () => ({
  name: '', age: '', gender: 'MALE',
  idProofType: 'AADHAR', idProofNumber: '',
  berthPreference: 'NO_PREFERENCE', seatNumber: ''
});

const SeatBookingPage = () => {
  const { trainId } = useParams();
  const navigate = useNavigate();

  const [train, setTrain] = useState(null);
  const [seats, setSeats] = useState([]);
  const [passengers, setPassengers] = useState([emptyPassenger()]);
  const [journeyDate, setJourneyDate] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trainRes, seatsRes] = await Promise.all([
          getTrainById(trainId),
          getTrainSeats(trainId)
        ]);
        setTrain(trainRes.data);
        setSeats(seatsRes.data || []);
      } catch (error) {
        toast.error('Failed to load train data');
        navigate('/trains/search');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trainId, navigate]);

  const addPassenger = () => {
    if (passengers.length >= 6) {
      toast.warning('Maximum 6 passengers per booking');
      return;
    }
    setPassengers([...passengers, emptyPassenger()]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) return;
    const updated = passengers.filter((_, i) => i !== index);
    setPassengers(updated);
    const updatedSeats = selectedSeats.filter((_, i) => i !== index);
    setSelectedSeats(updatedSeats);
  };

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
    if (errors[`passenger_${index}_${field}`]) {
      setErrors(prev => ({ ...prev, [`passenger_${index}_${field}`]: '' }));
    }
  };

  const toggleSeatSelection = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    const isSelected = selectedSeats.includes(seat.seatNumber);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat.seatNumber));
    } else {
      if (selectedSeats.length >= passengers.length) {
        toast.warning(`You can only select ${passengers.length} seat(s)`);
        return;
      }
      setSelectedSeats([...selectedSeats, seat.seatNumber]);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!journeyDate) newErrors.journeyDate = 'Journey date is required';
    else if (new Date(journeyDate) <= new Date()) newErrors.journeyDate = 'Journey date must be in the future';

    passengers.forEach((p, i) => {
      if (!p.name.trim()) newErrors[`passenger_${i}_name`] = 'Name is required';
      if (!p.age || p.age < 1 || p.age > 120) newErrors[`passenger_${i}_age`] = 'Valid age required (1-120)';
      if (!p.idProofNumber.trim()) newErrors[`passenger_${i}_idProofNumber`] = 'ID proof number is required';
    });

    return newErrors;
  };

  const handleProceedToPayment = () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the errors before proceeding');
      return;
    }

    const passengersWithSeats = passengers.map((p, i) => ({
      ...p,
      age: parseInt(p.age),
      seatNumber: selectedSeats[i] || null
    }));

    navigate('/payment', {
      state: {
        trainId: parseInt(trainId),
        train,
        journeyDate,
        passengers: passengersWithSeats,
        totalFare: train.farePerSeat * passengers.length
      }
    });
  };

  const getSeatColor = (seat) => {
    if (selectedSeats.includes(seat.seatNumber)) return '#1a237e';
    const colors = {
      AVAILABLE: '#4caf50',
      BOOKED: '#f44336',
      RAC: '#ff9800',
      WAITING: '#9c27b0',
    };
    return colors[seat.status] || '#999';
  };

  const getSeatsByCoach = () => {
    const coaches = {};
    seats.forEach(seat => {
      if (!coaches[seat.coach]) coaches[seat.coach] = [];
      coaches[seat.coach].push(seat);
    });
    return coaches;
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p>Loading booking details...</p>
      </div>
    );
  }

  const coachSeats = getSeatsByCoach();
  const totalFare = train ? train.farePerSeat * passengers.length : 0;

  return (
    <div className="booking-page">
      {/* Header */}
      <div className="booking-header">
        <div className="booking-header-bg"></div>
        <div className="booking-header-content">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <h1>🎫 Book Your Ticket</h1>
          <p>{train?.trainName} ({train?.trainNumber})</p>
          <div className="booking-route">
            <span>{train?.sourceStation}</span>
            <span className="route-arrow-white">→</span>
            <span>{train?.destinationStation}</span>
          </div>
        </div>
      </div>

      <div className="booking-content">
        <div className="booking-main">
          {/* Journey Date */}
          <div className="booking-section-card">
            <h2 className="section-heading">📅 Journey Date</h2>
            <div className="form-group">
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                className={`form-control ${errors.journeyDate ? 'error' : ''}`}
              />
              {errors.journeyDate && <span className="form-error">{errors.journeyDate}</span>}
            </div>
          </div>

          {/* Seat Selection */}
          <div className="booking-section-card">
            <h2 className="section-heading">💺 Select Seats (Optional)</h2>
            <p className="section-hint">Click on available seats to select. You can select up to {passengers.length} seat(s).</p>

            <div className="seat-legend-mini">
              {[
                { color: '#4caf50', label: 'Available' },
                { color: '#f44336', label: 'Booked' },
                { color: '#1a237e', label: 'Selected' },
                { color: '#ff9800', label: 'RAC' },
              ].map(item => (
                <div key={item.label} className="legend-mini-item">
                  <div className="legend-mini-dot" style={{ background: item.color }}></div>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            {Object.entries(coachSeats).map(([coach, coachSeatList]) => (
              <div key={coach} className="coach-mini">
                <div className="coach-mini-header">Coach {coach}</div>
                <div className="seats-mini-grid">
                  {coachSeatList.map(seat => (
                    <div
                      key={seat.id}
                      className={`seat-mini ${seat.status !== 'AVAILABLE' ? 'disabled' : ''} ${selectedSeats.includes(seat.seatNumber) ? 'selected' : ''}`}
                      style={{ background: getSeatColor(seat) }}
                      onClick={() => toggleSeatSelection(seat)}
                      title={`${seat.seatNumber} - ${seat.berthType} - ${seat.status}`}
                    >
                      <span className="seat-mini-num">{seat.seatNumber.replace(coach, '')}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {selectedSeats.length > 0 && (
              <div className="selected-seats-info">
                ✅ Selected: {selectedSeats.join(', ')}
              </div>
            )}
          </div>

          {/* Passenger Details */}
          <div className="booking-section-card">
            <div className="section-heading-row">
              <h2 className="section-heading">👥 Passenger Details</h2>
              <button className="btn btn-outline btn-sm" onClick={addPassenger}>
                + Add Passenger
              </button>
            </div>

            {passengers.map((passenger, index) => (
              <div key={index} className="passenger-form">
                <div className="passenger-form-header">
                  <span className="passenger-num">Passenger {index + 1}</span>
                  {index > 0 && (
                    <button className="remove-passenger-btn" onClick={() => removePassenger(index)}>
                      ✕ Remove
                    </button>
                  )}
                </div>

                <div className="passenger-fields">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      value={passenger.name}
                      onChange={(e) => updatePassenger(index, 'name', e.target.value)}
                      className={`form-control ${errors[`passenger_${index}_name`] ? 'error' : ''}`}
                      placeholder="Enter full name"
                    />
                    {errors[`passenger_${index}_name`] && (
                      <span className="form-error">{errors[`passenger_${index}_name`]}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Age *</label>
                    <input
                      type="number"
                      value={passenger.age}
                      onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                      className={`form-control ${errors[`passenger_${index}_age`] ? 'error' : ''}`}
                      placeholder="Age"
                      min="1"
                      max="120"
                    />
                    {errors[`passenger_${index}_age`] && (
                      <span className="form-error">{errors[`passenger_${index}_age`]}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Gender *</label>
                    <select
                      value={passenger.gender}
                      onChange={(e) => updatePassenger(index, 'gender', e.target.value)}
                      className="form-control"
                    >
                      {GENDER_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Berth Preference</label>
                    <select
                      value={passenger.berthPreference}
                      onChange={(e) => updatePassenger(index, 'berthPreference', e.target.value)}
                      className="form-control"
                    >
                      {BERTH_OPTIONS.map(b => <option key={b} value={b}>{b.replace('_', ' ')}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">ID Proof Type *</label>
                    <select
                      value={passenger.idProofType}
                      onChange={(e) => updatePassenger(index, 'idProofType', e.target.value)}
                      className="form-control"
                    >
                      {ID_PROOF_OPTIONS.map(id => <option key={id} value={id}>{id.replace('_', ' ')}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">ID Proof Number *</label>
                    <input
                      type="text"
                      value={passenger.idProofNumber}
                      onChange={(e) => updatePassenger(index, 'idProofNumber', e.target.value)}
                      className={`form-control ${errors[`passenger_${index}_idProofNumber`] ? 'error' : ''}`}
                      placeholder="Enter ID number"
                    />
                    {errors[`passenger_${index}_idProofNumber`] && (
                      <span className="form-error">{errors[`passenger_${index}_idProofNumber`]}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Booking Summary */}
        <div className="booking-sidebar">
          <div className="booking-summary">
            <h3 className="summary-title">📋 Booking Summary</h3>

            <div className="summary-train">
              <div className="summary-train-name">{train?.trainName}</div>
              <div className="summary-train-num">#{train?.trainNumber}</div>
            </div>

            <div className="summary-route">
              <div className="summary-station">{train?.sourceStation}</div>
              <div className="summary-arrow">→</div>
              <div className="summary-station">{train?.destinationStation}</div>
            </div>

            {journeyDate && (
              <div className="summary-row">
                <span>Journey Date</span>
                <span>{journeyDate}</span>
              </div>
            )}

            <div className="summary-divider"></div>

            <div className="summary-row">
              <span>Passengers</span>
              <span>{passengers.length}</span>
            </div>
            <div className="summary-row">
              <span>Fare per seat</span>
              <span>₹{train?.farePerSeat}</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total Fare</span>
              <span className="total-amount">₹{totalFare}</span>
            </div>

            {train?.availableSeats < passengers.length && (
              <div className="alert alert-warning" style={{ marginTop: '12px', fontSize: '12px' }}>
                ⚠️ Limited seats. You may be placed on RAC/Waiting list.
              </div>
            )}

            <button
              className="btn btn-primary btn-full btn-lg proceed-btn"
              onClick={handleProceedToPayment}
            >
              💳 Proceed to Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatBookingPage;

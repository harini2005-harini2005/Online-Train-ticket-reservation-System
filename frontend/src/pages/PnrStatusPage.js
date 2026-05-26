import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { getBookingByPnr } from '../services/api';
import './PnrStatusPage.css';

const PnrStatusPage = () => {
  const [pnrNumber, setPnrNumber] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!pnrNumber.trim()) {
      toast.warning('Please enter a PNR number');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const response = await getBookingByPnr(pnrNumber.trim().toUpperCase());
      setBooking(response.data);
    } catch (error) {
      setBooking(null);
      toast.error('PNR not found. Please check the number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      CONFIRMED: '#4caf50',
      RAC: '#ff9800',
      WAITING: '#2196f3',
      CANCELLED: '#f44336',
    };
    return colors[status] || '#999';
  };

  return (
    <div className="pnr-page">
      {/* Header */}
      <div className="pnr-header">
        <div className="pnr-header-bg"></div>
        <div className="pnr-header-content">
          <h1>📋 PNR Status</h1>
          <p>Check your booking status using PNR number</p>

          <form onSubmit={handleSearch} className="pnr-search-form">
            <div className="pnr-input-group">
              <input
                type="text"
                placeholder="Enter PNR Number (e.g., PNR12345678)"
                value={pnrNumber}
                onChange={(e) => setPnrNumber(e.target.value.toUpperCase())}
                className="pnr-input"
                maxLength={20}
              />
              <button type="submit" className="pnr-search-btn" disabled={loading}>
                {loading ? <span className="spinner spinner-sm"></span> : '🔍 Check Status'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Result */}
      <div className="pnr-content">
        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Fetching booking details...</p>
          </div>
        )}

        {!loading && searched && !booking && (
          <div className="pnr-not-found">
            <div className="not-found-icon">❌</div>
            <h3>PNR Not Found</h3>
            <p>No booking found for PNR: <strong>{pnrNumber}</strong></p>
            <p className="hint">Please check the PNR number and try again</p>
          </div>
        )}

        {!loading && booking && (
          <div className="pnr-result fade-in">
            {/* Status Banner */}
            <div
              className="status-banner"
              style={{ background: getStatusColor(booking.bookingStatus) }}
            >
              <div className="status-banner-content">
                <div className="status-icon">
                  {booking.bookingStatus === 'CONFIRMED' ? '✅' :
                   booking.bookingStatus === 'RAC' ? '⏳' :
                   booking.bookingStatus === 'WAITING' ? '📋' : '❌'}
                </div>
                <div>
                  <div className="status-label">Booking Status</div>
                  <div className="status-value">{booking.bookingStatus}</div>
                </div>
                <div className="pnr-display">
                  <div className="pnr-display-label">PNR</div>
                  <div className="pnr-display-value">{booking.pnrNumber}</div>
                </div>
              </div>
            </div>

            {/* Train Details */}
            <div className="pnr-details-grid">
              <div className="pnr-detail-card">
                <h3>🚂 Train Details</h3>
                <div className="pnr-detail-rows">
                  <div className="pnr-detail-row">
                    <span>Train Name</span>
                    <span>{booking.trainName}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Train Number</span>
                    <span>#{booking.trainNumber}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>From</span>
                    <span>{booking.sourceStation}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>To</span>
                    <span>{booking.destinationStation}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Journey Date</span>
                    <span>{booking.journeyDate}</span>
                  </div>
                </div>
              </div>

              <div className="pnr-detail-card">
                <h3>💰 Booking Details</h3>
                <div className="pnr-detail-rows">
                  <div className="pnr-detail-row">
                    <span>Booked By</span>
                    <span>{booking.userName}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Booking Date</span>
                    <span>{new Date(booking.bookingDate).toLocaleDateString()}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Passengers</span>
                    <span>{booking.totalPassengers}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Total Fare</span>
                    <span className="fare-highlight">₹{booking.totalFare}</span>
                  </div>
                  <div className="pnr-detail-row">
                    <span>Payment</span>
                    <span className={booking.paymentStatus === 'PAID' ? 'text-success' : ''}>
                      {booking.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Passengers */}
            {booking.passengers && booking.passengers.length > 0 && (
              <div className="pnr-passengers-card">
                <h3>👥 Passenger Details</h3>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Seat Number</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {booking.passengers.map((p, i) => (
                        <tr key={p.id}>
                          <td>{i + 1}</td>
                          <td><strong>{p.name}</strong></td>
                          <td>{p.age}</td>
                          <td>{p.gender}</td>
                          <td>
                            {p.seatNumber || (p.waitingNumber ? `WL/${p.waitingNumber}` : 'To be assigned')}
                          </td>
                          <td>
                            <span
                              className="badge"
                              style={{
                                background: getStatusColor(p.passengerStatus) + '20',
                                color: getStatusColor(p.passengerStatus)
                              }}
                            >
                              {p.passengerStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {!searched && (
          <div className="pnr-prompt">
            <div className="pnr-prompt-icon">🎫</div>
            <h3>Enter Your PNR Number</h3>
            <p>Your PNR number is a 12-character code starting with "PNR"</p>
            <p className="pnr-hint">You can find it in your booking confirmation email</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PnrStatusPage;

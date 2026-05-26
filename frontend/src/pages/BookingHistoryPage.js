import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getBookingHistory, cancelBooking } from '../services/api';
import './BookingHistoryPage.css';

const BookingHistoryPage = () => {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getBookingHistory();
      setBookings(response.data || []);
    } catch (error) {
      toast.error('Failed to load booking history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
    if (location.state?.showSuccess) {
      toast.success('🎉 Booking confirmed! Your e-ticket has been sent to your email.');
    }
  }, [location.state, fetchBookings]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? Refund will be processed based on cancellation policy.')) {
      return;
    }

    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled successfully. Refund will be processed in 5-7 business days.');
      fetchBookings();
    } catch (error) {
      toast.error(error.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      CONFIRMED: { class: 'badge-success', icon: '✅' },
      RAC: { class: 'badge-warning', icon: '⏳' },
      WAITING: { class: 'badge-info', icon: '📋' },
      CANCELLED: { class: 'badge-danger', icon: '❌' },
    };
    return config[status] || { class: 'badge-primary', icon: '📌' };
  };

  const getPaymentBadge = (status) => {
    const config = {
      PAID: { class: 'badge-success', label: '✅ Paid' },
      PENDING: { class: 'badge-warning', label: '⏳ Pending' },
      REFUNDED: { class: 'badge-info', label: '↩️ Refunded' },
    };
    return config[status] || { class: 'badge-primary', label: status };
  };

  const filteredBookings = filter === 'ALL'
    ? bookings
    : bookings.filter(b => b.bookingStatus === filter);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="history-page">
      {/* Header */}
      <div className="history-header">
        <div className="history-header-bg"></div>
        <div className="history-header-content">
          <h1>🎫 My Bookings</h1>
          <p>View and manage all your train bookings</p>
          <div className="booking-stats">
            <div className="booking-stat">
              <span className="stat-num">{bookings.length}</span>
              <span className="stat-lbl">Total</span>
            </div>
            <div className="booking-stat">
              <span className="stat-num">{bookings.filter(b => b.bookingStatus === 'CONFIRMED').length}</span>
              <span className="stat-lbl">Confirmed</span>
            </div>
            <div className="booking-stat">
              <span className="stat-num">{bookings.filter(b => b.bookingStatus === 'CANCELLED').length}</span>
              <span className="stat-lbl">Cancelled</span>
            </div>
          </div>
        </div>
      </div>

      <div className="history-content">
        {/* Filter Tabs */}
        <div className="filter-tabs">
          {['ALL', 'CONFIRMED', 'RAC', 'WAITING', 'CANCELLED'].map(status => (
            <button
              key={status}
              className={`filter-tab ${filter === status ? 'active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status === 'ALL' ? '📋 All' : status}
              <span className="filter-count">
                {status === 'ALL' ? bookings.length : bookings.filter(b => b.bookingStatus === status).length}
              </span>
            </button>
          ))}
        </div>

        {filteredBookings.length === 0 ? (
          <div className="no-bookings">
            <div className="no-bookings-icon">🎫</div>
            <h3>No Bookings Found</h3>
            <p>{filter === 'ALL' ? "You haven't made any bookings yet." : `No ${filter.toLowerCase()} bookings.`}</p>
            <a href="/trains/search" className="btn btn-primary">🔍 Search Trains</a>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map(booking => {
              const statusConfig = getStatusBadge(booking.bookingStatus);
              const paymentConfig = getPaymentBadge(booking.paymentStatus);
              const isExpanded = expandedId === booking.id;

              return (
                <div key={booking.id} className={`booking-card ${booking.bookingStatus.toLowerCase()}`}>
                  {/* Card Header */}
                  <div className="booking-card-header">
                    <div className="booking-pnr-section">
                      <div className="pnr-label">PNR Number</div>
                      <div className="pnr-number">{booking.pnrNumber}</div>
                    </div>
                    <div className="booking-badges">
                      <span className={`badge ${statusConfig.class}`}>
                        {statusConfig.icon} {booking.bookingStatus}
                      </span>
                      <span className={`badge ${paymentConfig.class}`}>
                        {paymentConfig.label}
                      </span>
                    </div>
                  </div>

                  {/* Train Info */}
                  <div className="booking-train-info">
                    <div className="booking-train-name">
                      🚂 {booking.trainName} <span className="train-num-small">#{booking.trainNumber}</span>
                    </div>
                    <div className="booking-route-display">
                      <span className="route-station">{booking.sourceStation}</span>
                      <span className="route-arrow-colored">→</span>
                      <span className="route-station">{booking.destinationStation}</span>
                    </div>
                  </div>

                  {/* Journey Details */}
                  <div className="booking-details-row">
                    <div className="booking-detail">
                      <span className="detail-icon">📅</span>
                      <div>
                        <div className="detail-label">Journey Date</div>
                        <div className="detail-val">{booking.journeyDate}</div>
                      </div>
                    </div>
                    <div className="booking-detail">
                      <span className="detail-icon">👥</span>
                      <div>
                        <div className="detail-label">Passengers</div>
                        <div className="detail-val">{booking.totalPassengers}</div>
                      </div>
                    </div>
                    <div className="booking-detail">
                      <span className="detail-icon">💰</span>
                      <div>
                        <div className="detail-label">Total Fare</div>
                        <div className="detail-val fare-val">₹{booking.totalFare}</div>
                      </div>
                    </div>
                    <div className="booking-detail">
                      <span className="detail-icon">🕐</span>
                      <div>
                        <div className="detail-label">Booked On</div>
                        <div className="detail-val">{new Date(booking.bookingDate).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>

                  {/* Passenger List (Expandable) */}
                  {booking.passengers && booking.passengers.length > 0 && (
                    <div className="passengers-section">
                      <button
                        className="expand-btn"
                        onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                      >
                        {isExpanded ? '▲ Hide Passengers' : `▼ View ${booking.passengers.length} Passenger(s)`}
                      </button>

                      {isExpanded && (
                        <div className="passengers-table fade-in">
                          <table>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Gender</th>
                                <th>Seat</th>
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
                                  <td>{p.seatNumber || (p.waitingNumber ? `WL/${p.waitingNumber}` : 'TBA')}</td>
                                  <td>
                                    <span className={`badge ${getStatusBadge(p.passengerStatus).class}`} style={{ fontSize: '11px' }}>
                                      {p.passengerStatus}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="booking-actions">
                    {booking.bookingStatus !== 'CANCELLED' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                      >
                        {cancellingId === booking.id ? (
                          <><span className="spinner spinner-sm"></span> Cancelling...</>
                        ) : (
                          '❌ Cancel Booking'
                        )}
                      </button>
                    )}
                    {booking.bookingStatus === 'CANCELLED' && booking.paymentStatus === 'REFUNDED' && (
                      <div className="refund-info">
                        ↩️ Refund processed
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingHistoryPage;

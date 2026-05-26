import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  adminGetAnalytics, adminGetAllTrains, adminGetAllBookings,
  adminCreateTrain, adminUpdateTrain, adminDeleteTrain
} from '../services/api';
import './AdminDashboard.css';

const INITIAL_TRAIN_FORM = {
  trainNumber: '', trainName: '', sourceStation: '', destinationStation: '',
  departureTime: '', arrivalTime: '', journeyDuration: '', totalSeats: 100,
  racSeats: 10, waitingListLimit: 20, farePerSeat: '', trainType: 'EXPRESS',
  daysOfOperation: 'MON,TUE,WED,THU,FRI,SAT,SUN'
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [trains, setTrains] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTrainModal, setShowTrainModal] = useState(false);
  const [editingTrain, setEditingTrain] = useState(null);
  const [trainForm, setTrainForm] = useState(INITIAL_TRAIN_FORM);
  const [formLoading, setFormLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, trainsRes, bookingsRes] = await Promise.all([
        adminGetAnalytics(),
        adminGetAllTrains(),
        adminGetAllBookings()
      ]);
      setAnalytics(analyticsRes.data);
      setTrains(trainsRes.data || []);
      setBookings(bookingsRes.data || []);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleTrainFormChange = (e) => {
    const { name, value } = e.target;
    setTrainForm(prev => ({ ...prev, [name]: value }));
  };

  const openAddTrainModal = () => {
    setEditingTrain(null);
    setTrainForm(INITIAL_TRAIN_FORM);
    setShowTrainModal(true);
  };

  const openEditTrainModal = (train) => {
    setEditingTrain(train);
    setTrainForm({
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      sourceStation: train.sourceStation,
      destinationStation: train.destinationStation,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      journeyDuration: train.journeyDuration,
      totalSeats: train.totalSeats,
      racSeats: train.racSeats,
      waitingListLimit: train.waitingListLimit,
      farePerSeat: train.farePerSeat,
      trainType: train.trainType,
      daysOfOperation: train.daysOfOperation
    });
    setShowTrainModal(true);
  };

  const handleTrainSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      if (editingTrain) {
        await adminUpdateTrain(editingTrain.id, trainForm);
        toast.success('Train updated successfully');
      } else {
        await adminCreateTrain(trainForm);
        toast.success('Train created successfully');
      }
      setShowTrainModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to save train');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTrain = async (trainId, trainName) => {
    if (!window.confirm(`Deactivate train "${trainName}"?`)) return;
    try {
      await adminDeleteTrain(trainId);
      toast.success('Train deactivated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to deactivate train');
    }
  };

  const filteredTrains = trains.filter(t =>
    t.trainName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.trainNumber?.includes(searchQuery) ||
    t.sourceStation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.destinationStation?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBookings = bookings.filter(b =>
    b.pnrNumber?.includes(searchQuery.toUpperCase()) ||
    b.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.trainName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-bg"></div>
        <div className="admin-header-content">
          <div className="admin-title-section">
            <h1>⚙️ Admin Dashboard</h1>
            <p>Manage trains, bookings, and system analytics</p>
          </div>
          <button className="btn btn-outline-white-admin" onClick={fetchData}>
            🔄 Refresh
          </button>
        </div>
      </div>

      <div className="admin-content">
        {/* Sidebar */}
        <div className="admin-sidebar">
          {[
            { id: 'overview', icon: '📊', label: 'Overview' },
            { id: 'trains', icon: '🚂', label: 'Trains' },
            { id: 'bookings', icon: '🎫', label: 'Bookings' },
          ].map(tab => (
            <button
              key={tab.id}
              className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="admin-main">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="fade-in">
              <h2 className="admin-section-title">📊 System Overview</h2>

              <div className="analytics-grid">
                {[
                  { icon: '👥', label: 'Total Users', value: analytics?.totalUsers || 0, color: '#1a237e' },
                  { icon: '🚂', label: 'Total Trains', value: analytics?.totalTrains || 0, color: '#2e7d32' },
                  { icon: '🎫', label: 'Total Bookings', value: analytics?.totalBookings || 0, color: '#e65100' },
                  { icon: '✅', label: 'Active Bookings', value: analytics?.activeBookings || 0, color: '#6a1b9a' },
                  { icon: '💰', label: 'Total Revenue', value: `₹${(analytics?.totalRevenue || 0).toLocaleString()}`, color: '#1b5e20' },
                ].map((stat, i) => (
                  <div key={i} className="analytics-card" style={{ borderTopColor: stat.color }}>
                    <div className="analytics-icon">{stat.icon}</div>
                    <div className="analytics-value" style={{ color: stat.color }}>{stat.value}</div>
                    <div className="analytics-label">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent Bookings */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <h3>🕐 Recent Bookings</h3>
                </div>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>PNR</th>
                        <th>User</th>
                        <th>Train</th>
                        <th>Date</th>
                        <th>Fare</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 8).map(booking => (
                        <tr key={booking.id}>
                          <td><strong>{booking.pnrNumber}</strong></td>
                          <td>{booking.userName}</td>
                          <td>{booking.trainName}</td>
                          <td>{booking.journeyDate}</td>
                          <td>₹{booking.totalFare}</td>
                          <td>
                            <span className={`badge badge-${
                              booking.bookingStatus === 'CONFIRMED' ? 'success' :
                              booking.bookingStatus === 'CANCELLED' ? 'danger' :
                              booking.bookingStatus === 'WAITING' ? 'info' : 'warning'
                            }`}>
                              {booking.bookingStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Trains Tab */}
          {activeTab === 'trains' && (
            <div className="fade-in">
              <div className="admin-section-header">
                <h2 className="admin-section-title">🚂 Train Management</h2>
                <button className="btn btn-primary" onClick={openAddTrainModal}>
                  + Add New Train
                </button>
              </div>

              <div className="admin-search-bar">
                <input
                  type="text"
                  placeholder="🔍 Search trains by name, number, or station..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <div className="admin-card">
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Train #</th>
                        <th>Name</th>
                        <th>Route</th>
                        <th>Timing</th>
                        <th>Seats</th>
                        <th>Fare</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTrains.map(train => (
                        <tr key={train.id}>
                          <td><strong>{train.trainNumber}</strong></td>
                          <td>{train.trainName}</td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div>{train.sourceStation}</div>
                              <div style={{ color: '#999' }}>→ {train.destinationStation}</div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div>{train.departureTime}</div>
                              <div style={{ color: '#999' }}>{train.arrivalTime}</div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div style={{ color: '#4caf50', fontWeight: 700 }}>{train.availableSeats} avail</div>
                              <div style={{ color: '#999' }}>/ {train.totalSeats} total</div>
                            </div>
                          </td>
                          <td><strong>₹{train.farePerSeat}</strong></td>
                          <td>
                            <span className={`badge ${train.isActive ? 'badge-success' : 'badge-danger'}`}>
                              {train.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => openEditTrainModal(train)}
                              >
                                ✏️
                              </button>
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteTrain(train.id, train.trainName)}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="fade-in">
              <h2 className="admin-section-title">🎫 All Bookings</h2>

              <div className="admin-search-bar">
                <input
                  type="text"
                  placeholder="🔍 Search by PNR, user name, or train..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <div className="admin-card">
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>PNR</th>
                        <th>User</th>
                        <th>Train</th>
                        <th>Route</th>
                        <th>Journey Date</th>
                        <th>Passengers</th>
                        <th>Fare</th>
                        <th>Status</th>
                        <th>Payment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(booking => (
                        <tr key={booking.id}>
                          <td><strong style={{ color: '#1a237e' }}>{booking.pnrNumber}</strong></td>
                          <td>{booking.userName}</td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div style={{ fontWeight: 600 }}>{booking.trainName}</div>
                              <div style={{ color: '#999' }}>#{booking.trainNumber}</div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div>{booking.sourceStation}</div>
                              <div style={{ color: '#999' }}>→ {booking.destinationStation}</div>
                            </div>
                          </td>
                          <td>{booking.journeyDate}</td>
                          <td style={{ textAlign: 'center' }}>{booking.totalPassengers}</td>
                          <td><strong>₹{booking.totalFare}</strong></td>
                          <td>
                            <span className={`badge badge-${
                              booking.bookingStatus === 'CONFIRMED' ? 'success' :
                              booking.bookingStatus === 'CANCELLED' ? 'danger' :
                              booking.bookingStatus === 'WAITING' ? 'info' : 'warning'
                            }`}>
                              {booking.bookingStatus}
                            </span>
                          </td>
                          <td>
                            <span className={`badge badge-${
                              booking.paymentStatus === 'PAID' ? 'success' :
                              booking.paymentStatus === 'REFUNDED' ? 'info' : 'warning'
                            }`}>
                              {booking.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Train Modal */}
      {showTrainModal && (
        <div className="modal-overlay" onClick={() => setShowTrainModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTrain ? '✏️ Edit Train' : '➕ Add New Train'}</h2>
              <button className="modal-close" onClick={() => setShowTrainModal(false)}>✕</button>
            </div>

            <form onSubmit={handleTrainSubmit} className="modal-form">
              <div className="modal-form-grid">
                <div className="form-group">
                  <label className="form-label">Train Number *</label>
                  <input
                    type="text"
                    name="trainNumber"
                    value={trainForm.trainNumber}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    placeholder="e.g., 12301"
                    required
                    disabled={!!editingTrain}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Train Name *</label>
                  <input
                    type="text"
                    name="trainName"
                    value={trainForm.trainName}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    placeholder="e.g., Rajdhani Express"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Source Station *</label>
                  <input
                    type="text"
                    name="sourceStation"
                    value={trainForm.sourceStation}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    placeholder="e.g., New Delhi"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Destination Station *</label>
                  <input
                    type="text"
                    name="destinationStation"
                    value={trainForm.destinationStation}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    placeholder="e.g., Mumbai Central"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Departure Time *</label>
                  <input
                    type="time"
                    name="departureTime"
                    value={trainForm.departureTime}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Arrival Time *</label>
                  <input
                    type="time"
                    name="arrivalTime"
                    value={trainForm.arrivalTime}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Journey Duration</label>
                  <input
                    type="text"
                    name="journeyDuration"
                    value={trainForm.journeyDuration}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    placeholder="e.g., 15h 40m"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Train Type *</label>
                  <select
                    name="trainType"
                    value={trainForm.trainType}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    required
                  >
                    <option value="EXPRESS">Express</option>
                    <option value="SUPERFAST">Superfast</option>
                    <option value="RAJDHANI">Rajdhani</option>
                    <option value="SHATABDI">Shatabdi</option>
                    <option value="LOCAL">Local</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Total Seats *</label>
                  <input
                    type="number"
                    name="totalSeats"
                    value={trainForm.totalSeats}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Fare Per Seat (₹) *</label>
                  <input
                    type="number"
                    name="farePerSeat"
                    value={trainForm.farePerSeat}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">RAC Seats</label>
                  <input
                    type="number"
                    name="racSeats"
                    value={trainForm.racSeats}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Waiting List Limit</label>
                  <input
                    type="number"
                    name="waitingListLimit"
                    value={trainForm.waitingListLimit}
                    onChange={handleTrainFormChange}
                    className="form-control"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Days of Operation</label>
                <input
                  type="text"
                  name="daysOfOperation"
                  value={trainForm.daysOfOperation}
                  onChange={handleTrainFormChange}
                  className="form-control"
                  placeholder="MON,TUE,WED,THU,FRI,SAT,SUN"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowTrainModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? (
                    <><span className="spinner spinner-sm"></span> Saving...</>
                  ) : (
                    editingTrain ? '✅ Update Train' : '➕ Add Train'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

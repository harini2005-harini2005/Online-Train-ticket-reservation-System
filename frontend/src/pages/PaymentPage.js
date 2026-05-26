import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { bookTicket } from '../services/api';
import './PaymentPage.css';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
  { id: 'DEBIT_CARD', label: 'Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { id: 'CREDIT_CARD', label: 'Credit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
  { id: 'NET_BANKING', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  { id: 'WALLET', label: 'Wallet', icon: '👛', desc: 'Paytm, Amazon Pay' },
];

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state;

  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [loading, setLoading] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    upiId: '', cardNumber: '', cardName: '', expiry: '', cvv: ''
  });
  const [errors, setErrors] = useState({});

  if (!bookingData) {
    navigate('/trains/search');
    return null;
  }

  const { train, journeyDate, passengers, totalFare, trainId } = bookingData;

  const validatePayment = () => {
    const newErrors = {};
    if (selectedMethod === 'UPI') {
      if (!paymentDetails.upiId || !paymentDetails.upiId.includes('@')) {
        newErrors.upiId = 'Enter a valid UPI ID (e.g., name@upi)';
      }
    } else if (selectedMethod === 'DEBIT_CARD' || selectedMethod === 'CREDIT_CARD') {
      if (!paymentDetails.cardNumber || paymentDetails.cardNumber.replace(/\s/g, '').length !== 16) {
        newErrors.cardNumber = 'Enter a valid 16-digit card number';
      }
      if (!paymentDetails.cardName) newErrors.cardName = 'Card holder name is required';
      if (!paymentDetails.expiry || !/^\d{2}\/\d{2}$/.test(paymentDetails.expiry)) {
        newErrors.expiry = 'Enter valid expiry (MM/YY)';
      }
      if (!paymentDetails.cvv || paymentDetails.cvv.length < 3) {
        newErrors.cvv = 'Enter valid CVV';
      }
    }
    return newErrors;
  };

  const handlePayment = async () => {
    const validationErrors = validatePayment();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const request = {
        trainId,
        journeyDate,
        passengers: passengers.map(p => ({
          name: p.name,
          age: p.age,
          gender: p.gender,
          idProofType: p.idProofType,
          idProofNumber: p.idProofNumber,
          berthPreference: p.berthPreference,
          seatNumber: p.seatNumber || null
        })),
        paymentMethod: selectedMethod
      };

      const response = await bookTicket(request);
      toast.success('🎉 Booking confirmed! Check your email for e-ticket.');
      navigate('/booking-history', {
        state: { newBooking: response.data, showSuccess: true }
      });
    } catch (error) {
      toast.error(error.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  return (
    <div className="payment-page">
      {/* Header */}
      <div className="payment-header">
        <div className="payment-header-bg"></div>
        <div className="payment-header-content">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <h1>💳 Secure Payment</h1>
          <p>Complete your booking for {train?.trainName}</p>
        </div>
      </div>

      <div className="payment-content">
        {/* Left: Payment Form */}
        <div className="payment-form-section">
          {/* Payment Methods */}
          <div className="payment-card">
            <h2 className="payment-section-title">💳 Select Payment Method</h2>
            <div className="payment-methods">
              {PAYMENT_METHODS.map(method => (
                <div
                  key={method.id}
                  className={`payment-method-item ${selectedMethod === method.id ? 'selected' : ''}`}
                  onClick={() => { setSelectedMethod(method.id); setErrors({}); }}
                >
                  <span className="method-icon">{method.icon}</span>
                  <div className="method-info">
                    <div className="method-label">{method.label}</div>
                    <div className="method-desc">{method.desc}</div>
                  </div>
                  <div className="method-radio">
                    {selectedMethod === method.id && <div className="radio-dot"></div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          <div className="payment-card">
            <h2 className="payment-section-title">🔐 Payment Details</h2>

            {selectedMethod === 'UPI' && (
              <div className="payment-details-form">
                <div className="upi-icons">
                  {['📱 GPay', '📱 PhonePe', '📱 Paytm', '📱 BHIM'].map(app => (
                    <span key={app} className="upi-app-badge">{app}</span>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label">UPI ID</label>
                  <input
                    type="text"
                    placeholder="yourname@upi"
                    value={paymentDetails.upiId}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, upiId: e.target.value })}
                    className={`form-control ${errors.upiId ? 'error' : ''}`}
                  />
                  {errors.upiId && <span className="form-error">{errors.upiId}</span>}
                </div>
              </div>
            )}

            {(selectedMethod === 'DEBIT_CARD' || selectedMethod === 'CREDIT_CARD') && (
              <div className="payment-details-form">
                <div className="card-preview">
                  <div className="card-chip">💳</div>
                  <div className="card-number-display">
                    {paymentDetails.cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div className="card-bottom">
                    <div className="card-name-display">{paymentDetails.cardName || 'CARD HOLDER'}</div>
                    <div className="card-expiry-display">{paymentDetails.expiry || 'MM/YY'}</div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={paymentDetails.cardNumber}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, cardNumber: formatCardNumber(e.target.value) })}
                    className={`form-control ${errors.cardNumber ? 'error' : ''}`}
                    maxLength={19}
                  />
                  {errors.cardNumber && <span className="form-error">{errors.cardNumber}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Card Holder Name</label>
                  <input
                    type="text"
                    placeholder="Name as on card"
                    value={paymentDetails.cardName}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, cardName: e.target.value.toUpperCase() })}
                    className={`form-control ${errors.cardName ? 'error' : ''}`}
                  />
                  {errors.cardName && <span className="form-error">{errors.cardName}</span>}
                </div>

                <div className="card-row">
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={paymentDetails.expiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, '');
                        if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                        setPaymentDetails({ ...paymentDetails, expiry: v });
                      }}
                      className={`form-control ${errors.expiry ? 'error' : ''}`}
                      maxLength={5}
                    />
                    {errors.expiry && <span className="form-error">{errors.expiry}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="password"
                      placeholder="•••"
                      value={paymentDetails.cvv}
                      onChange={(e) => setPaymentDetails({ ...paymentDetails, cvv: e.target.value.replace(/\D/g, '') })}
                      className={`form-control ${errors.cvv ? 'error' : ''}`}
                      maxLength={4}
                    />
                    {errors.cvv && <span className="form-error">{errors.cvv}</span>}
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'NET_BANKING' && (
              <div className="payment-details-form">
                <div className="bank-grid">
                  {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', 'Canara'].map(bank => (
                    <div key={bank} className="bank-item">🏦 {bank}</div>
                  ))}
                </div>
                <p className="bank-note">You will be redirected to your bank's secure portal</p>
              </div>
            )}

            {selectedMethod === 'WALLET' && (
              <div className="payment-details-form">
                <div className="wallet-grid">
                  {['📱 Paytm', '🛒 Amazon Pay', '📦 Flipkart Pay', '🔵 Mobikwik'].map(w => (
                    <div key={w} className="wallet-item">{w}</div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Security Badge */}
          <div className="security-badge">
            <span>🔒</span>
            <span>Your payment is secured with 256-bit SSL encryption</span>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="payment-sidebar">
          <div className="order-summary">
            <h3 className="summary-title">📋 Order Summary</h3>

            <div className="order-train">
              <div className="order-train-name">{train?.trainName}</div>
              <div className="order-train-route">
                {train?.sourceStation} → {train?.destinationStation}
              </div>
              <div className="order-journey-date">📅 {journeyDate}</div>
            </div>

            <div className="order-divider"></div>

            <div className="order-passengers">
              <h4>Passengers ({passengers?.length})</h4>
              {passengers?.map((p, i) => (
                <div key={i} className="order-passenger">
                  <span>{p.name}</span>
                  <span>{p.age} yrs, {p.gender}</span>
                </div>
              ))}
            </div>

            <div className="order-divider"></div>

            <div className="order-fare-breakdown">
              <div className="fare-row">
                <span>Base Fare ({passengers?.length} × ₹{train?.farePerSeat})</span>
                <span>₹{totalFare}</span>
              </div>
              <div className="fare-row">
                <span>Service Charge</span>
                <span>₹0</span>
              </div>
              <div className="fare-row">
                <span>GST</span>
                <span>Included</span>
              </div>
            </div>

            <div className="order-divider"></div>

            <div className="order-total">
              <span>Total Amount</span>
              <span className="order-total-amount">₹{totalFare}</span>
            </div>

            <button
              className="btn btn-primary btn-full pay-btn"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <><span className="spinner spinner-sm"></span> Processing...</>
              ) : (
                `🔒 Pay ₹${totalFare}`
              )}
            </button>

            <p className="payment-note">
              By proceeding, you agree to our Terms & Conditions and Refund Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;

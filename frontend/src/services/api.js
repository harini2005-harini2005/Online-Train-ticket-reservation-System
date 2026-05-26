const BASE_URL = 'http://localhost:8080/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    const errorMessage = data?.message || data?.error || 'Something went wrong';
    throw new Error(errorMessage);
  }
  return data;
};

// ---- Auth APIs ----
export const registerUser = async (userData) => {
  const response = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
};

export const loginUser = async (credentials) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return handleResponse(response);
};

// ---- Train APIs ----
export const searchTrains = async (source, destination) => {
  const response = await fetch(
    `${BASE_URL}/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`,
    { headers: getAuthHeaders() }
  );
  return handleResponse(response);
};

export const getAllTrains = async () => {
  const response = await fetch(`${BASE_URL}/trains`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

export const getTrainById = async (id) => {
  const response = await fetch(`${BASE_URL}/trains/${id}`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

export const getTrainSeats = async (trainId) => {
  const response = await fetch(`${BASE_URL}/trains/${trainId}/seats`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

export const getAvailableSeats = async (trainId) => {
  const response = await fetch(`${BASE_URL}/trains/${trainId}/available-seats`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

// ---- Booking APIs ----
export const bookTicket = async (bookingData) => {
  const response = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(bookingData),
  });
  return handleResponse(response);
};

export const cancelBooking = async (bookingId) => {
  const response = await fetch(`${BASE_URL}/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

export const getBookingByPnr = async (pnrNumber) => {
  const response = await fetch(`${BASE_URL}/bookings/pnr/${pnrNumber}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

export const getBookingHistory = async () => {
  const response = await fetch(`${BASE_URL}/bookings/history`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

// ---- Admin APIs ----
export const adminGetAllTrains = async () => {
  const response = await fetch(`${BASE_URL}/admin/trains`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

export const adminCreateTrain = async (trainData) => {
  const response = await fetch(`${BASE_URL}/admin/trains`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(trainData),
  });
  return handleResponse(response);
};

export const adminUpdateTrain = async (id, trainData) => {
  const response = await fetch(`${BASE_URL}/admin/trains/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(trainData),
  });
  return handleResponse(response);
};

export const adminDeleteTrain = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/trains/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
};

export const adminGetAllBookings = async () => {
  const response = await fetch(`${BASE_URL}/admin/bookings`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

export const adminGetAnalytics = async () => {
  const response = await fetch(`${BASE_URL}/admin/analytics`, { headers: getAuthHeaders() });
  return handleResponse(response);
};

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { searchTrains } from '../services/api';
import TrainCard from '../components/TrainCard';
import './TrainSearchPage.css';

const TrainSearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [source, setSource] = useState(searchParams.get('source') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [sortBy, setSortBy] = useState('departure');
  const [filterType, setFilterType] = useState('ALL');

  const handleSearch = useCallback(async (e) => {
    if (e) e.preventDefault();
    if (!source.trim() || !destination.trim()) {
      toast.warning('Please enter both source and destination');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const response = await searchTrains(source.trim(), destination.trim());
      setTrains(response.data || []);
      if ((response.data || []).length === 0) {
        toast.info('No trains found for this route');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to search trains');
      setTrains([]);
    } finally {
      setLoading(false);
    }
  }, [source, destination]);

  useEffect(() => {
    if (searchParams.get('source') && searchParams.get('destination')) {
      handleSearch();
    }
  }, [searchParams, handleSearch]);

  const getSortedFilteredTrains = () => {
    let result = [...trains];

    if (filterType !== 'ALL') {
      result = result.filter(t => t.trainType === filterType);
    }

    result.sort((a, b) => {
      if (sortBy === 'departure') return a.departureTime?.localeCompare(b.departureTime);
      if (sortBy === 'fare') return a.farePerSeat - b.farePerSeat;
      if (sortBy === 'duration') return a.journeyDuration?.localeCompare(b.journeyDuration);
      if (sortBy === 'seats') return b.availableSeats - a.availableSeats;
      return 0;
    });

    return result;
  };

  const displayTrains = getSortedFilteredTrains();

  return (
    <div className="search-page">
      {/* Search Header */}
      <div className="search-header">
        <div className="search-header-bg"></div>
        <div className="search-header-content">
          <h1>🔍 Search Trains</h1>
          <p>Find the best trains for your journey</p>

          <form onSubmit={handleSearch} className="search-bar-form">
            <div className="search-bar-fields">
              <div className="search-bar-field">
                <span className="field-icon">🚉</span>
                <input
                  type="text"
                  placeholder="From station"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="search-bar-input"
                  list="src-list"
                />
                <datalist id="src-list">
                  <option value="New Delhi" /><option value="Mumbai Central" />
                  <option value="Mumbai CST" /><option value="Kolkata" />
                  <option value="Howrah" /><option value="Chennai Central" />
                  <option value="Bangalore" /><option value="Pune" />
                  <option value="Amritsar" /><option value="Trivandrum" />
                </datalist>
              </div>

              <button
                type="button"
                className="swap-icon-btn"
                onClick={() => { const t = source; setSource(destination); setDestination(t); }}
              >⇄</button>

              <div className="search-bar-field">
                <span className="field-icon">🏁</span>
                <input
                  type="text"
                  placeholder="To station"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="search-bar-input"
                  list="dst-list"
                />
                <datalist id="dst-list">
                  <option value="New Delhi" /><option value="Mumbai Central" />
                  <option value="Mumbai CST" /><option value="Kolkata" />
                  <option value="Howrah" /><option value="Chennai Central" />
                  <option value="Bangalore" /><option value="Pune" />
                  <option value="Amritsar" /><option value="Trivandrum" />
                </datalist>
              </div>

              <div className="search-bar-field date-field">
                <span className="field-icon">📅</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="search-bar-input"
                />
              </div>

              <button type="submit" className="search-bar-btn" disabled={loading}>
                {loading ? <span className="spinner spinner-sm"></span> : '🔍 Search'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="search-results-container">
        {searched && (
          <div className="results-header">
            <div className="results-info">
              {loading ? (
                <span>Searching trains...</span>
              ) : (
                <span>
                  <strong>{displayTrains.length}</strong> train{displayTrains.length !== 1 ? 's' : ''} found
                  {source && destination && ` from ${source} to ${destination}`}
                </span>
              )}
            </div>

            {trains.length > 0 && (
              <div className="results-controls">
                <div className="filter-group">
                  <label>Filter:</label>
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="filter-select">
                    <option value="ALL">All Types</option>
                    <option value="RAJDHANI">Rajdhani</option>
                    <option value="SHATABDI">Shatabdi</option>
                    <option value="SUPERFAST">Superfast</option>
                    <option value="EXPRESS">Express</option>
                    <option value="LOCAL">Local</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Sort by:</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
                    <option value="departure">Departure Time</option>
                    <option value="fare">Fare (Low to High)</option>
                    <option value="duration">Duration</option>
                    <option value="seats">Available Seats</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Searching for trains...</p>
          </div>
        ) : searched && displayTrains.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🚂</div>
            <h3>No Trains Found</h3>
            <p>No trains available for <strong>{source}</strong> → <strong>{destination}</strong></p>
            <p className="no-results-hint">Try different stations or check the spelling</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              ← Back to Home
            </button>
          </div>
        ) : (
          <div className="trains-list">
            {displayTrains.map((train, i) => (
              <div key={train.id} style={{ animationDelay: `${i * 0.1}s` }}>
                <TrainCard train={train} />
              </div>
            ))}
          </div>
        )}

        {!searched && (
          <div className="search-prompt">
            <div className="search-prompt-icon">🚂</div>
            <h3>Search for Trains</h3>
            <p>Enter source and destination to find available trains</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainSearchPage;

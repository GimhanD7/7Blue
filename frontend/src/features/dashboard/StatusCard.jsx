/**
 * StatusCard Component
 * Displays the current database connection status with modern styling.
 */
import React from 'react';

const StatusCard = ({ dbStatus }) => {
  return (
    <div className="status-box">
      <h3>Backend Status</h3>
      <p>{dbStatus}</p>
    </div>
  );
};

export default StatusCard;

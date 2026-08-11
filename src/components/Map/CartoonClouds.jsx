import React from 'react';

export function CartoonClouds() {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Cloud 1 */}
      <div className="absolute top-4 left-[-150px] animate-cloud-slow opacity-80">
        <svg width="140" height="60" viewBox="0 0 140 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 45C8.9543 45 0 36.0457 0 25C0 15.2822 6.90605 7.17724 16.1487 5.37899C19.8665 -1.1648 27.279 -5 35.5 -5C44.757 -5 52.8336 -0.198381 57.0862 7.0392C60.3643 5.09376 64.2057 4 68.3 4C78.0754 4 86.2081 11.0264 87.7289 20.3703C91.1342 18.2323 95.1741 17 99.5 17C110.822 17 120 26.1782 120 37.5C120 48.8218 110.822 58 99.5 58H20V45Z" fill="#FFFFFF" fillOpacity="0.85"/>
        </svg>
      </div>

      {/* Cloud 2 */}
      <div className="absolute top-16 left-[-200px] animate-cloud-fast opacity-70" style={{ animationDelay: '12s' }}>
        <svg width="180" height="70" viewBox="0 0 180 70" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M25 55C11.1929 55 0 43.8071 0 30C0 18.0694 8.4017 8.09919 19.6469 5.82701C24.1672 -2.48316 33.203 -7 43.25 -7C54.4965 -7 64.3166 -0.603387 69.4975 8.78847C73.4831 6.42589 78.1541 5 83.13 5C95.0145 5 104.903 13.5683 106.751 24.9195C110.892 22.321 115.804 20.82 121.07 20.82C134.848 20.82 146 31.9723 146 45.75C146 59.5277 134.848 70.68 121.07 70.68H25V55Z" fill="#FFFFFF" fillOpacity="0.9"/>
        </svg>
      </div>
    </div>
  );
}

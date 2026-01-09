import React from 'react';

const ChartVisualizer = ({ chartData, type }) => {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  
  // Get ascendant sign number (1-12)
  const ascendantSignNum = chartData.ascendant?.sign_num || 1;
  
  // North Indian Chart: Houses are FIXED in position, signs rotate
  // House 1 is always at top (12 o'clock position)
  // Signs rotate based on ascendant
  
  // Fixed house positions in North Indian style (clockwise from top)
  const houseLayout = [
    { house: 1, x: 250, y: 50, label: '1st' },    // Top (12 o'clock)
    { house: 2, x: 400, y: 100, label: '2nd' },   // Top-right
    { house: 3, x: 450, y: 250, label: '3rd' },   // Right
    { house: 4, x: 400, y: 400, label: '4th' },   // Bottom-right
    { house: 5, x: 250, y: 450, label: '5th' },   // Bottom (6 o'clock)
    { house: 6, x: 100, y: 400, label: '6th' },   // Bottom-left
    { house: 7, x: 50, y: 250, label: '7th' },    // Left (9 o'clock)
    { house: 8, x: 100, y: 100, label: '8th' },   // Top-left
    { house: 9, x: 180, y: 150, label: '9th' },   // Inner top-left
    { house: 10, x: 320, y: 150, label: '10th' }, // Inner top-right
    { house: 11, x: 320, y: 350, label: '11th' }, // Inner bottom-right
    { house: 12, x: 180, y: 350, label: '12th' }, // Inner bottom-left
  ];
  
  // Map signs to houses based on ascendant
  // House 1 contains the ascendant sign
  const houseToSign = {};
  const signToPlanets = {};
  
  for (let i = 0; i < 12; i++) {
    const houseNum = i + 1;
    const signIndex = (ascendantSignNum - 1 + i) % 12;
    houseToSign[houseNum] = signs[signIndex];
  }
  
  // Group planets by their sign
  if (chartData.planets) {
    Object.entries(chartData.planets).forEach(([planet, pos]) => {
      const planetSign = type === 'Navamsha' ? pos.sign : pos.sign;
      if (!signToPlanets[planetSign]) {
        signToPlanets[planetSign] = [];
      }
      signToPlanets[planetSign].push({
        name: planet,
        degree: pos.degree || 0
      });
    });
  }

  return (
    <div className="w-full aspect-square" data-testid="chart-visualizer">
      <svg viewBox="0 0 500 500" className="w-full h-full">
        {/* Background */}
        <rect x="0" y="0" width="500" height="500" fill="#0f172a" />
        
        {/* Outer Diamond */}
        <path
          d="M 250 20 L 480 250 L 250 480 L 20 250 Z"
          fill="none"
          stroke="rgba(251, 191, 36, 0.4)"
          strokeWidth="2"
        />
        
        {/* Main Cross - Dividing into 4 quadrants */}
        <line x1="250" y1="20" x2="250" y2="480" stroke="rgba(251, 191, 36, 0.4)" strokeWidth="2" />
        <line x1="20" y1="250" x2="480" y2="250" stroke="rgba(251, 191, 36, 0.4)" strokeWidth="2" />
        
        {/* Diagonal Lines - Creating 12 houses */}
        <line x1="135" y1="135" x2="365" y2="365" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1.5" />
        <line x1="365" y1="135" x2="135" y2="365" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1.5" />
        
        {/* Inner diamond lines */}
        <line x1="250" y1="135" x2="365" y2="250" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" />
        <line x1="365" y1="250" x2="250" y2="365" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" />
        <line x1="250" y1="365" x2="135" y2="250" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" />
        <line x1="135" y1="250" x2="250" y2="135" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" />
        
        {/* Houses with Signs and Planets */}
        {houseLayout.map((house) => {
          const signInHouse = houseToSign[house.house];
          const planetsInHouse = signToPlanets[signInHouse] || [];
          
          return (
            <g key={house.house} className="chart-house">
              {/* House Number */}
              <text
                x={house.x}
                y={house.y - 25}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9"
                fontFamily="Manrope"
                fontWeight="600"
              >
                {house.label}
              </text>
              
              {/* Sign Name */}
              <text
                x={house.x}
                y={house.y - 10}
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="12"
                fontWeight="700"
                fontFamily="Cinzel"
              >
                {signInHouse.substring(0, 3).toUpperCase()}
              </text>
              
              {/* Ascendant marker */}
              {house.house === 1 && (
                <text
                  x={house.x}
                  y={house.y + 5}
                  textAnchor="middle"
                  fill="#22d3ee"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="Cinzel"
                >
                  ASC
                </text>
              )}
              
              {/* Planets in House */}
              {planetsInHouse.length > 0 && (
                <g>
                  {planetsInHouse.map((planet, pIndex) => (
                    <g key={pIndex}>
                      <text
                        x={house.x}
                        y={house.y + 15 + (pIndex * 14)}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="11"
                        fontFamily="Manrope"
                        fontWeight="600"
                        className="planet-marker"
                      >
                        {planet.name.substring(0, 2)}
                      </text>
                      <text
                        x={house.x}
                        y={house.y + 24 + (pIndex * 14)}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="8"
                        fontFamily="Manrope"
                      >
                        {planet.degree.toFixed(0)}°
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </g>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="mt-4 text-center">
        <p className="text-text-secondary text-xs font-manrope">
          {type === 'Navamsha' ? 'Navamsha Chart (D9) - Vedic Sidereal' : 'Birth Chart (D1) - Vedic Sidereal'}
        </p>
        <p className="text-text-muted text-xs font-manrope mt-1">
          ASC: {chartData.ascendant?.sign} {chartData.ascendant?.degree?.toFixed(2)}° | North Indian Style | Lahiri Ayanamsa
        </p>
      </div>
    </div>
  );
};

export default ChartVisualizer;

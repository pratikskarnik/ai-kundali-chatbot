import React from 'react';

const ChartVisualizer = ({ chartData, type }) => {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  
  // Get ascendant sign number (1-12)
  const ascendantSignNum = chartData.ascendant?.sign_num || 1;
  
  // Create houses array based on ascendant
  // In North Indian chart, ascendant is always placed in house 1 (top middle)
  const houses = [];
  for (let i = 0; i < 12; i++) {
    const signIndex = (ascendantSignNum - 1 + i) % 12;
    houses.push({
      number: i + 1,
      sign: signs[signIndex],
      planets: []
    });
  }
  
  // Distribute planets into houses
  if (chartData.planets) {
    Object.entries(chartData.planets).forEach(([planet, pos]) => {
      const planetSign = type === 'Navamsha' ? pos.sign : pos.sign;
      const houseIndex = houses.findIndex(h => h.sign === planetSign);
      if (houseIndex !== -1) {
        houses[houseIndex].planets.push(planet);
      }
    });
  }
  
  // North Indian Diamond Chart Layout
  // House positions in diamond format
  const housePositions = [
    { x: 250, y: 50 },   // House 1 (top)
    { x: 400, y: 100 },  // House 2
    { x: 450, y: 250 },  // House 3
    { x: 400, y: 400 },  // House 4
    { x: 250, y: 450 },  // House 5 (bottom)
    { x: 100, y: 400 },  // House 6
    { x: 50, y: 250 },   // House 7 (left)
    { x: 100, y: 100 },  // House 8
    { x: 150, y: 150 },  // House 9 (inner top-left)
    { x: 350, y: 150 },  // House 10 (inner top-right)
    { x: 350, y: 350 },  // House 11 (inner bottom-right)
    { x: 150, y: 350 },  // House 12 (inner bottom-left)
  ];

  return (
    <div className="w-full aspect-square" data-testid="chart-visualizer">
      <svg viewBox="0 0 500 500" className="w-full h-full">
        {/* Background */}
        <rect x="0" y="0" width="500" height="500" fill="#0f172a" />
        
        {/* Outer Diamond */}
        <path
          d="M 250 20 L 480 250 L 250 480 L 20 250 Z"
          fill="none"
          stroke="rgba(251, 191, 36, 0.3)"
          strokeWidth="2"
        />
        
        {/* Inner Cross */}
        <line x1="250" y1="20" x2="250" y2="480" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        <line x1="20" y1="250" x2="480" y2="250" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        
        {/* Diagonal Lines */}
        <line x1="20" y1="250" x2="250" y2="20" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        <line x1="250" y1="20" x2="480" y2="250" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        <line x1="480" y1="250" x2="250" y2="480" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        <line x1="250" y1="480" x2="20" y2="250" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1" />
        
        {/* Inner Diamond */}
        <path
          d="M 250 125 L 375 250 L 250 375 L 125 250 Z"
          fill="none"
          stroke="rgba(251, 191, 36, 0.2)"
          strokeWidth="1"
        />
        
        {/* Houses and Planets */}
        {houses.map((house, index) => {
          const pos = housePositions[index];
          return (
            <g key={index} className="chart-house">
              {/* House Number */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r="3"
                fill="#fbbf24"
              />
              <text
                x={pos.x}
                y={pos.y - 10}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="Manrope"
              >
                {house.number}
              </text>
              
              {/* Sign Name */}
              <text
                x={pos.x}
                y={pos.y + 20}
                textAnchor="middle"
                fill="#fbbf24"
                fontSize="11"
                fontWeight="600"
                fontFamily="Cinzel"
              >
                {house.sign.substring(0, 3)}
              </text>
              
              {/* Planets in House */}
              {house.planets.length > 0 && (
                <g>
                  {house.planets.map((planet, pIndex) => (
                    <text
                      key={pIndex}
                      x={pos.x}
                      y={pos.y + 35 + (pIndex * 12)}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="10"
                      fontFamily="Manrope"
                      fontWeight="500"
                      className="planet-marker"
                    >
                      {planet.substring(0, 2)}
                    </text>
                  ))}
                </g>
              )}
            </g>
          );
        })}
        
        {/* Ascendant Marker */}
        <text
          x="250"
          y="15"
          textAnchor="middle"
          fill="#22d3ee"
          fontSize="12"
          fontWeight="700"
          fontFamily="Cinzel"
        >
          ASC
        </text>
      </svg>
      
      {/* Legend */}
      <div className="mt-4 text-center">
        <p className="text-text-secondary text-xs font-manrope">
          {type === 'Navamsha' ? 'Navamsha Chart (D9) - Vedic Sidereal' : 'Birth Chart (D1) - Vedic Sidereal'}
        </p>
        <p className="text-text-muted text-xs font-manrope mt-1">
          ASC: {chartData.ascendant?.sign} | North Indian Style | Lahiri Ayanamsa
        </p>
      </div>
    </div>
  );
};

export default ChartVisualizer;

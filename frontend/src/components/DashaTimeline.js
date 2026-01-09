import React from 'react';
import { Star, Clock, TrendingUp } from 'lucide-react';

const DashaTimeline = ({ dashaData }) => {
  if (!dashaData) return null;

  const planetColors = {
    'Sun': '#fbbf24',
    'Moon': '#e0e7ff',
    'Mars': '#ef4444',
    'Mercury': '#22c55e',
    'Jupiter': '#f59e0b',
    'Venus': '#ec4899',
    'Saturn': '#6366f1',
    'Rahu': '#78716c',
    'Ketu': '#a8a29e'
  };

  const getCurrentAge = (birthDate) => {
    const birth = new Date(birthDate);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1;
    }
    return age;
  };

  const isCurrentPeriod = (period) => {
    const today = new Date();
    const start = new Date(period.start_date);
    const end = new Date(period.end_date);
    return today >= start && today <= end;
  };

  const getCurrentDasha = () => {
    return dashaData.periods.find(p => isCurrentPeriod(p));
  };

  const currentDasha = getCurrentDasha();

  return (
    <div className="space-y-6">
      {/* Current Dasha Highlight */}
      {currentDasha && (
        <div className="glass-card rounded-2xl p-6 border-2 border-primary-main/50">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-primary-main" />
            <h3 className="text-xl font-cinzel font-bold text-text-primary">
              Current Mahadasha
            </h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: planetColors[currentDasha.planet] }}
              ></div>
              <span className="text-2xl font-cinzel font-bold text-primary-main">
                {currentDasha.planet}
              </span>
            </div>
            <p className="text-text-secondary font-manrope text-sm">
              {currentDasha.start_date} to {currentDasha.end_date}
            </p>
            <p className="text-text-primary font-manrope">
              {currentDasha.years} years total
            </p>
          </div>
        </div>
      )}

      {/* Birth Nakshatra */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Star className="w-5 h-5 text-primary-main" />
          <h3 className="text-lg font-cinzel font-bold text-text-primary">
            Birth Nakshatra
          </h3>
        </div>
        <div className="space-y-2 font-manrope">
          <div className="flex justify-between">
            <span className="text-text-secondary">Nakshatra:</span>
            <span className="text-text-primary font-semibold">{dashaData.birth_nakshatra}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Lord:</span>
            <span className="text-text-primary font-semibold">{dashaData.nakshatra_lord}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-secondary">Balance at Birth:</span>
            <span className="text-text-primary font-semibold">
              {dashaData.dasha_balance_at_birth.toFixed(2)} years
            </span>
          </div>
        </div>
      </div>

      {/* Dasha Timeline */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Clock className="w-5 h-5 text-primary-main" />
          <h3 className="text-lg font-cinzel font-bold text-text-primary">
            Mahadasha Periods
          </h3>
        </div>

        <div className="space-y-4">
          {dashaData.periods.slice(0, 5).map((period, index) => {
            const isCurrent = isCurrentPeriod(period);
            const isPast = new Date(period.end_date) < new Date();
            
            return (
              <div 
                key={index}
                className={`relative pl-8 pb-4 border-l-2 ${
                  isCurrent ? 'border-primary-main' : isPast ? 'border-text-muted/30' : 'border-text-muted/50'
                }`}
              >
                {/* Timeline dot */}
                <div 
                  className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-2 ${
                    isCurrent ? 'border-primary-main bg-primary-main' : 'border-text-muted bg-background-card'
                  }`}
                  style={{ 
                    backgroundColor: isCurrent ? planetColors[period.planet] : undefined 
                  }}
                ></div>

                {/* Content */}
                <div className={`${isPast ? 'opacity-50' : ''}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span 
                      className="text-lg font-cinzel font-bold"
                      style={{ color: planetColors[period.planet] }}
                    >
                      {period.planet}
                    </span>
                    {isCurrent && (
                      <span className="text-xs bg-primary-main text-black px-2 py-0.5 rounded-full font-manrope font-bold">
                        NOW
                      </span>
                    )}
                    {isPast && (
                      <span className="text-xs bg-text-muted/20 text-text-muted px-2 py-0.5 rounded-full font-manrope">
                        Past
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm font-manrope mb-1">
                    {period.start_date} → {period.end_date}
                  </p>
                  <p className="text-text-muted text-xs font-manrope">
                    Duration: {period.years} years
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-text-muted text-xs font-manrope text-center mt-6">
          Showing first 5 periods of 120-year Vimshottari cycle
        </p>
      </div>
    </div>
  );
};

export default DashaTimeline;

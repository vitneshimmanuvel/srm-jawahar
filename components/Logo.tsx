import React from 'react';

// Using a styled text representation since we can't guarantee external image loading
// but mimicking the visual style of the SRM logo.
export const Logo: React.FC<{ className?: string }> = ({ className = "h-12" }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
        {/* Placeholder for the actual logo image if URL was available */}
        {/* <img src="/path/to/logo.png" alt="SRM Logo" className="h-full object-contain" /> */}
        
        {/* CSS Text-based fallback to match the brand identity */}
        <div className="flex flex-col items-start leading-none">
            <h1 className="text-4xl font-bold text-srm-red tracking-tight" style={{ fontFamily: 'cursive' }}>SRM</h1>
            <div className="bg-srm-orange text-white text-[10px] font-bold px-2 py-0.5 transform -skew-x-12 mt-1 shadow-sm">
                SWEETS & CAKES
            </div>
        </div>
    </div>
  );
};
import React, { useState, useEffect, useCallback } from 'react';

/**
 * Countdown component
 * Displays a large animated countdown number with pulse/scale effect
 * Calls onComplete when countdown finishes
 */
function Countdown({ from = 3, onComplete, onTick }) {
  const [count, setCount] = useState(from);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (count <= 0) {
      if (onComplete) onComplete();
      return;
    }

    if (onTick) onTick(count);

    const timer = setTimeout(() => {
      setAnimKey((prev) => prev + 1);
      setCount((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [count, onComplete, onTick]);

  if (count <= 0) return null;

  return (
    <div className="countdown-overlay">
      <div key={animKey} className="countdown-number">
        {count}
      </div>
    </div>
  );
}

export default Countdown;

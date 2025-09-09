import React, { useEffect, useState } from 'react';

interface CountdownProps {
  targetDate: Date | string;
  label?: string;
  onEnd?: () => void;
}

function getTimeRemaining(targetUTC: Date) {
  // Obtenir la date actuelle en UTC
  const now = new Date();
  const nowUTC = new Date(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds());
  
  const total = targetUTC.getTime() - nowUTC.getTime();

  // Assurer que le total n'est jamais négatif
  if (total < 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  return { total, days, hours, minutes, seconds };
}

const Countdown: React.FC<CountdownProps> = ({ targetDate, label, onEnd }) => {
  // S'assurer que la targetDate est bien un objet Date UTC
  const targetDateAsDate = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;

  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(targetDateAsDate));

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = getTimeRemaining(targetDateAsDate);
      setTimeLeft(remaining);

      if (remaining.total <= 0) {
        clearInterval(timer);
        if (onEnd) {
          onEnd();
        }
      }
    }, 1000);

    // Nettoyer l'intervalle au démontage du composant
    return () => clearInterval(timer);
  }, [targetDateAsDate, onEnd]);

  if (timeLeft.total <= 0) {
    return <span>{label ? `${label} est terminé !` : 'Terminé !'}</span>;
  }

  return (
    <div className="w-full flex flex-row flex-wrap items-center justify-center gap-1 text-center">
      {label && <p className="text-base font-bold text-white dark:text-gray-200 min-w-[2ch]">{label}</p>}
      <span className="text-base font-bold text-white dark:text-gray-200 min-w-[2ch]">{timeLeft.days}j</span>
      <span className="text-base font-bold text-white dark:text-gray-200 min-w-[3ch]">{String(timeLeft.hours).padStart(2, '0')}h</span>
      <span className="text-base font-bold text-white dark:text-gray-200 min-w-[3ch]">{String(timeLeft.minutes).padStart(2, '0')}m</span>
      <span className="text-base font-bold text-white dark:text-gray-200 min-w-[3ch]">{String(timeLeft.seconds).padStart(2, '0')}s</span>
    </div>
  );
};

export default Countdown; 
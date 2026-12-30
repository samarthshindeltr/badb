import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { eventConfig, getEventTargetDate } from '../../config/eventConfig';
import './Countdown.css';

function computeTimeLeft(targetMs) {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { passed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { passed: false, days, hours, minutes, seconds };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(() =>
    computeTimeLeft(getEventTargetDate().getTime()),
  );

  useEffect(() => {
    const targetMs = getEventTargetDate().getTime();
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetMs));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (timeLeft.passed) {
    return (
      <div className="countdown countdown--passed" role="status" aria-live="polite">
        <Sparkles size={22} className="countdown__passed-icon" aria-hidden="true" />
        <p className="countdown__passed-title">
          The configured event date has arrived or passed!
        </p>
        <p className="countdown__passed-sub">
          {eventConfig.schedule.dateDisplay} {eventConfig.schedule.eventYear} •{' '}
          {eventConfig.schedule.timeDisplay} — {eventConfig.schedule.yearNote}.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: pad2(timeLeft.days) },
    { label: 'Hours', value: pad2(timeLeft.hours) },
    { label: 'Minutes', value: pad2(timeLeft.minutes) },
    { label: 'Seconds', value: pad2(timeLeft.seconds) },
  ];

  return (
    <div className="countdown" aria-label="Event countdown timer">
      <p className="countdown__heading">
        Countdown to {eventConfig.schedule.dateDisplay}, {eventConfig.schedule.eventYear}
      </p>

      <div className="countdown__grid">
        {units.map((unit) => (
          <div key={unit.label} className="countdown__box">
            <span className="countdown__value">{unit.value}</span>
            <span className="countdown__label">{unit.label}</span>
          </div>
        ))}
      </div>

      <p className="countdown__note">
        {eventConfig.schedule.timeDisplay} IST • {eventConfig.schedule.yearNote}
      </p>
    </div>
  );
}

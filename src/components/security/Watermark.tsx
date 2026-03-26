import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface WatermarkProps {
  className?: string;
}

export function Watermark({ className = '' }: WatermarkProps) {
  const { user, profile } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ip, setIp] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setIp(data.ip))
      .catch(() => setIp(''));

    return () => clearInterval(interval);
  }, []);

  if (!user || !profile) return null;

  const formattedTime = currentTime.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${className}`}
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-32 gap-y-48 opacity-10 select-none">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="text-center transform rotate-[-30deg] whitespace-nowrap">
            <div className="text-lg font-bold text-foreground">{profile.username}</div>
            <div className="text-sm text-foreground">{user.email}</div>
            {ip && <div className="text-xs text-foreground">IP: {ip}</div>}
            <div className="text-[10px] text-foreground">{formattedTime}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

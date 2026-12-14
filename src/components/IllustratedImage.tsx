import { useState } from 'react';
import { Monitor } from 'lucide-react';

interface IllustratedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function IllustratedImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Illustration pédagogique',
}: IllustratedImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-slate-200 text-slate-600 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Monitor className="w-10 h-10 text-blue-600 mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-700 text-center">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

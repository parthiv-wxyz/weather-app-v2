"use client";

import { useId } from "react";
import { WeatherKind } from "@/utils/api";

interface WeatherIconProps {
  kind: WeatherKind;
  className?: string;
}

export default function WeatherIcon({
  kind,
  className = "w-12 h-12",
}: WeatherIconProps) {
  const uid = useId().replace(/:/g, "");
  const sunGrad = `sun-${uid}`;
  const moonGrad = `moon-${uid}`;
  const cloudGrad = `cloud-${uid}`;
  const rainGrad = `rain-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={sunGrad}
          x1="16"
          y1="12"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
        <linearGradient
          id={moonGrad}
          x1="18"
          y1="14"
          x2="46"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient
          id={cloudGrad}
          x1="16"
          y1="22"
          x2="48"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient
          id={rainGrad}
          x1="0"
          y1="0"
          x2="0"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {kind === "clear" && (
        <g>
          <circle cx="32" cy="32" r="13" fill={`url(#${sunGrad})`} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="9"
              x2="32"
              y2="14"
              stroke="#FDE047"
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </g>
      )}

      {kind === "night" && (
        <g>
          <path
            d="M42.5 39.2A14.5 14.5 0 0 1 24.8 21.5a14.5 14.5 0 1 0 17.7 17.7Z"
            fill={`url(#${moonGrad})`}
          />
          <circle cx="44" cy="18" r="1.7" fill="#E0E7FF" opacity="0.85" />
          <circle cx="49" cy="25" r="1.2" fill="#C7D2FE" opacity="0.7" />
        </g>
      )}

      {kind === "partly-cloudy" && (
        <g>
          <circle cx="23" cy="24" r="9.5" fill={`url(#${sunGrad})`} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="23"
              y1="10"
              x2="23"
              y2="12.5"
              stroke="#FDE047"
              strokeWidth="2.2"
              strokeLinecap="round"
              transform={`rotate(${deg} 23 24)`}
            />
          ))}
          <path
            d="M22 45h22.5a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 23.6 26a9.5 9.5 0 0 0-1.6 19Z"
            fill={`url(#${cloudGrad})`}
          />
        </g>
      )}

      {kind === "partly-cloudy-night" && (
        <g>
          <path
            d="M29.5 28.5a10 10 0 0 1-11.2-11.2 10 10 0 1 0 11.2 11.2Z"
            fill={`url(#${moonGrad})`}
          />
          <path
            d="M22 46h22.5a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 23.6 27a9.5 9.5 0 0 0-1.6 19Z"
            fill={`url(#${cloudGrad})`}
          />
        </g>
      )}

      {kind === "cloudy" && (
        <g>
          <path
            d="M17 44h28a9 9 0 0 0 1.5-17.9A12.5 12.5 0 0 0 22.3 23a10.5 10.5 0 0 0-5.3 21Z"
            fill={`url(#${cloudGrad})`}
          />
        </g>
      )}

      {kind === "fog" && (
        <g>
          <path
            d="M17 36h28a8 8 0 0 0 1.3-15.9A11 11 0 0 0 24.5 18a9.5 9.5 0 0 0-7.5 18Z"
            fill={`url(#${cloudGrad})`}
            opacity="0.9"
          />
          <line
            x1="15"
            y1="42"
            x2="49"
            y2="42"
            stroke="#CBD5E1"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.8"
          />
          <line
            x1="20"
            y1="48"
            x2="44"
            y2="48"
            stroke="#94A3B8"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )}

      {kind === "rain" && (
        <g>
          <path
            d="M17 38h28a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 23.8 19a10 10 0 0 0-6.8 19Z"
            fill={`url(#${cloudGrad})`}
          />
          <line
            x1="23"
            y1="43"
            x2="20"
            y2="51"
            stroke="#38BDF8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="32"
            y1="43"
            x2="29"
            y2="53"
            stroke="#0EA5E9"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="41"
            y1="43"
            x2="38"
            y2="51"
            stroke="#38BDF8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {kind === "storm" && (
        <g>
          <path
            d="M17 37h28a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 23.8 18a10 10 0 0 0-6.8 19Z"
            fill={`url(#${cloudGrad})`}
          />
          <path d="M33 38l-5 9h5l-2 8 9-11h-5l3-6h-5Z" fill="#FACC15" />
        </g>
      )}

      {kind === "snow" && (
        <g>
          <path
            d="M17 38h28a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 23.8 19a10 10 0 0 0-6.8 19Z"
            fill={`url(#${cloudGrad})`}
          />
          <circle cx="22" cy="46" r="2.2" fill="#E0F2FE" />
          <circle cx="32" cy="50" r="2.2" fill="#BAE6FD" />
          <circle cx="42" cy="46" r="2.2" fill="#E0F2FE" />
          <circle cx="27" cy="54" r="1.8" fill="#E0F2FE" opacity="0.85" />
          <circle cx="37" cy="54" r="1.8" fill="#BAE6FD" opacity="0.85" />
        </g>
      )}
    </svg>
  );
}

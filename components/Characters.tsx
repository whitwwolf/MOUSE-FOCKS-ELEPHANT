import React from 'react';

export const ElephantIcon: React.FC<{ size: number, angle: number }> = ({ size, angle }) => (
  <svg
    width={size * 2}
    height={size * 2}
    viewBox="0 0 100 100"
    style={{
      transform: `rotate(${angle}rad)`,
      overflow: 'visible'
    }}
  >
    {/* Body */}
    <circle cx="50" cy="50" r="45" fill="#A0AEC0" stroke="#2D3748" strokeWidth="3" />
    {/* Ears */}
    <ellipse cx="20" cy="30" rx="25" ry="35" fill="#A0AEC0" stroke="#2D3748" strokeWidth="3" transform="rotate(-20 20 30)" />
    <ellipse cx="80" cy="30" rx="25" ry="35" fill="#A0AEC0" stroke="#2D3748" strokeWidth="3" transform="rotate(20 80 30)" />
    {/* Trunk */}
    <path d="M50 50 Q 50 120 20 90" stroke="#A0AEC0" strokeWidth="12" fill="none" strokeLinecap="round" />
    {/* Eyes */}
    <circle cx="40" cy="45" r="5" fill="white" />
    <circle cx="40" cy="45" r="2" fill="black" />
    <circle cx="60" cy="45" r="5" fill="white" />
    <circle cx="60" cy="45" r="2" fill="black" />
  </svg>
);

export const CatIcon: React.FC<{ size: number, angle: number }> = ({ size, angle }) => (
  <svg
    width={size * 2}
    height={size * 2}
    viewBox="0 0 100 100"
    style={{
      transform: `rotate(${angle}rad)`,
      overflow: 'visible'
    }}
  >
    {/* Body */}
    <path d="M20 80 Q 50 10 80 80 Z" fill="#ED8936" stroke="#7B341E" strokeWidth="3" />
    {/* Head */}
    <circle cx="50" cy="40" r="30" fill="#ED8936" stroke="#7B341E" strokeWidth="3" />
    {/* Ears */}
    <path d="M25 25 L 35 5 L 45 20 Z" fill="#ED8936" stroke="#7B341E" strokeWidth="3" />
    <path d="M55 20 L 65 5 L 75 25 Z" fill="#ED8936" stroke="#7B341E" strokeWidth="3" />
    {/* Eyes - Angry */}
    <path d="M35 35 L 45 40" stroke="black" strokeWidth="2" />
    <path d="M65 35 L 55 40" stroke="black" strokeWidth="2" />
    <circle cx="40" cy="40" r="3" fill="black" />
    <circle cx="60" cy="40" r="3" fill="black" />
    {/* Whiskers */}
    <path d="M20 45 L 5 40 M20 50 L 5 50 M20 55 L 5 60" stroke="black" strokeWidth="1" />
    <path d="M80 45 L 95 40 M80 50 L 95 50 M80 55 L 95 60" stroke="black" strokeWidth="1" />
  </svg>
);

export const PeanutIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M30 30 Q 50 50 70 30 Q 90 50 70 70 Q 50 50 30 70 Q 10 50 30 30 Z" fill="#D69E2E" stroke="#744210" strokeWidth="2" />
    <path d="M35 35 Q 50 60 65 35" stroke="#F6E05E" strokeWidth="2" fill="none" opacity="0.5" />
  </svg>
);

export const MouseIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {/* Body */}
    <ellipse cx="50" cy="50" rx="35" ry="30" fill="#F6E05E" stroke="#B7791F" strokeWidth="2" />
    {/* Ears */}
    <circle cx="25" cy="25" r="15" fill="#F6E05E" stroke="#B7791F" strokeWidth="2" />
    <circle cx="75" cy="25" r="15" fill="#F6E05E" stroke="#B7791F" strokeWidth="2" />
    {/* Eyes */}
    <circle cx="35" cy="45" r="4" fill="black" />
    <circle cx="65" cy="45" r="4" fill="black" />
    {/* Nose */}
    <circle cx="50" cy="55" r="3" fill="#E53E3E" />
    {/* Whiskers */}
    <path d="M20 55 L 5 50 M20 60 L 5 60 M20 65 L 5 70" stroke="black" strokeWidth="1" />
    <path d="M80 55 L 95 50 M80 60 L 95 60 M80 65 L 95 70" stroke="black" strokeWidth="1" />
  </svg>
);
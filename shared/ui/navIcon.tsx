// components/ui/NavIcon.tsx
import React from "react";

interface NavIconProps {
  src: string;
  alt: string;
  className?: string;
}

export const NavIcon = ({ src, alt, className = "w-[18px] h-[18px]" }: NavIconProps) => (
  <img
    src={src}
    alt={alt}
    className={`relative object-contain ${className}`}
    onError={(e) => {
      (e.target as HTMLImageElement).style.opacity = "0.3";
    }}
  />
);
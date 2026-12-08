"use client";

import React from "react";

export type ProductKind = "essentials" | "medicines" | "city" | "electronics" | "snacks";

const PRODUCT_THUMBS: Record<ProductKind, { src: string; alt: string }> = {
  essentials: {
    src: "/images/card-v11-essentials.jpg",
    alt: "Sealed 500ml water bottle, butter biscuits, and USB-C fast charger",
  },
  medicines: {
    src: "/images/real-v11-right-meds.png",
    alt: "First-aid travel box, cough relief syrup, and tablet strip",
  },
  city: {
    src: "/images/real-v11-city-float.png",
    alt: "Heritage Indian sweets gift box, laddoos bowl, and crunchy bhujia",
  },
  electronics: {
    src: "/images/card-v11-essentials.jpg",
    alt: "Fast USB-C charger and braided charging cable",
  },
  snacks: {
    src: "/images/real-v11-left-snacks.png",
    alt: "Packaged drinking water bottle, potato chips, and masala corn curls",
  },
};

export default function ProductArt({
  kind,
  className = "w-full h-full",
}: {
  kind: ProductKind;
  className?: string;
}) {
  const thumb = PRODUCT_THUMBS[kind];
  return (
    <img
      src={thumb.src}
      alt={thumb.alt}
      className={`object-contain object-center bg-white p-0.5 select-none ${className}`}
      draggable={false}
    />
  );
}

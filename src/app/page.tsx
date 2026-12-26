import React, { Suspense } from "react";
import { FlowerGarden } from "@/components/FlowerGarden";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="garden-shell" />}>
      <FlowerGarden />
    </Suspense>
  );
}

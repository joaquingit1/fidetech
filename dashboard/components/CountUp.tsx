"use client";
import { useEffect, useState } from "react";

export default function CountUp({
  to,
  duration = 900,
  decimals = 0,
  className = "",
}: {
  to: number;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (to <= 0) { setValue(to); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);

  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {value.toLocaleString("es-AR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </span>
  );
}

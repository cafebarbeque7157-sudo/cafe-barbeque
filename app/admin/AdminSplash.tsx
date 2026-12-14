"use client";
import { useEffect, useState } from "react";

export default function AdminSplash() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1150);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div className="admin-splash" aria-label="Opening CAFE BARBEQUE Admin">
      <div className="admin-splash-mark">
        <span className="admin-splash-line" />
        <span className="admin-splash-name">CAFE BARBEQUE</span>
        <span className="admin-splash-caption">ADMIN</span>
      </div>
    </div>
  );
}

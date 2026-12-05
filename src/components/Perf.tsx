"use client";
import { useEffect } from "react";
import { deviceTier, initPress, initReveal, initScrollState } from "@/lib/perf";
import { loadMotion } from "@/lib/motion";

export function Perf() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.tier = deviceTier();
    loadMotion();
    const offPress = initPress();
    const offScroll = initScrollState();
    const offReveal = initReveal();
    return () => { offPress(); offScroll(); offReveal(); };
  }, []);
  return null;
}

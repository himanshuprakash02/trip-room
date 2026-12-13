import type { ReactNode } from "react";
import { motion } from "motion/react";

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 26,
  mass: 0.75,
};

export const SPRING_SMOOTH = {
  type: "spring" as const,
  stiffness: 280,
  damping: 24,
};

interface FireCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function FireCard({
  children,
  className = "",
  delay = 0,
}: FireCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2, transition: SPRING_SNAPPY }}
      className={`relative overflow-hidden transition-shadow duration-200 hover:shadow-md dark:hover:shadow-black/30 ${className}`}
    >
      {children}
    </motion.section>
  );
}

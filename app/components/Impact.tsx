"use client";

import React from "react";
import { motion } from "framer-motion";
import { Users, Timer, MapPin, Heart } from "lucide-react";

export const stats = [
  { icon: Users, value: "1,000+", label: "Donors we aim to onboard" },
  { icon: Timer, value: "<30 min", label: "Target response time" },
  { icon: MapPin, value: "City-wide", label: "Real-time coverage" },
  { icon: Heart, value: "Countless", label: "Lives we hope to touch" },
];

export default function Impact() {
  return (
    <section id="impact" className="relative overflow-hidden bg-gray-900 py-20 sm:py-24 text-white">
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-rose-600/20 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-rose-400">
            Our Impact
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
            We're not just building an app.
            <br />
            <span className="text-gray-400">We're building a safety net.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-300">
            Our goal is simple: no patient should ever wait for blood because
            no one knew where to find it.
          </p>
        </motion.div>

        <div className="mt-12 sm:mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-7 text-center backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/20"
            >
              <stat.icon size={26} className="mx-auto mb-4 text-rose-400" />
              <div className="mb-1 text-2xl sm:text-3xl font-bold">{stat.value}</div>
              <div className="text-xs sm:text-sm text-gray-400">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mx-auto mt-12 sm:mt-16 max-w-2xl text-center text-sm sm:text-base text-gray-400 leading-relaxed"
        >
          And beyond the numbers, we plan to partner with hospitals and the
          Ministry of Public Health to run free blood group testing campaigns —
          so our community grows stronger, one verified hero at a time.
        </motion.p>
      </div>
    </section>
  );
}

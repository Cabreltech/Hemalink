"use client";

import React from "react";
import { motion } from "framer-motion";
import { Building2, Heart, Bike, MapPin, Zap } from "lucide-react";

export const features = [
  {
    icon: Building2,
    title: "Verified hospitals",
    description:
      "Every hospital on Hemalink is vetted. No impersonators, no risk — just trusted institutions asking for help.",
  },
  {
    icon: Heart,
    title: "A community of donors",
    description:
      "Donors sign up, get notified based on their blood type and location, and become the answer to someone's prayer.",
  },
  {
    icon: Bike,
    title: "Trained riders who deliver hope",
    description:
      "Our trained riders pick up blood and deliver it fast in temperature-controlled cold boxes.",
  },
  {
    icon: MapPin,
    title: "Real-time everything",
    description:
      "See hospitals, donors, and riders on a live map. Track every delivery from pickup to drop-off.",
  },
  {
    icon: Zap,
    title: "Built for emergencies",
    description:
      "When stock runs out, Hemalink doesn't pause. It reaches out, dispatches, and moves — automatically.",
  },
];

export default function Solution() {
  return (
    <section id="solution" className="bg-gradient-to-b from-white to-rose-50/30 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-red-600">
            Our Solution
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            One platform. Three heroes. Zero delay.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-600">
            Hemalink brings together the people who need blood, the people who
            give it, and the people who carry it — all in one place.
          </p>
        </motion.div>

        <div className="mt-12 sm:mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group rounded-3xl border border-gray-100 bg-white p-6 sm:p-7 transition-all hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md transition-transform group-hover:scale-110">
                <feature.icon size={22} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-gray-600">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

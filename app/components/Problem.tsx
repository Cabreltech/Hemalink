"use client";

import React from "react";
import { motion } from "framer-motion";
import { Clock, MapPinOff, PhoneOff } from "lucide-react";

export const problems = [
  {
    icon: Clock,
    title: "Minutes feel like hours",
    description:
      "When a patient needs blood, every second of waiting is a second of uncertainty. Families hold their breath while hospitals scramble.",
  },
  {
    icon: MapPinOff,
    title: "No one knows who's nearby",
    description:
      "Hospitals often don't know which donors or riders are close enough to help in time. Goodwill exists — but it can't be found.",
  },
  {
    icon: PhoneOff,
    title: "The call never comes",
    description:
      "Donors want to give. Riders want to help. But without a system connecting them, their willingness fades into silence.",
  },
];

export default function Problem() {
  return (
    <section id="problem" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-red-600">
            The Problem
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            Blood shortages aren't just a supply issue.
            <br />
            <span className="text-gray-500">They're a connection issue.</span>
          </h2>
        </motion.div>

        <div className="mt-12 sm:mt-16 grid gap-6 sm:gap-8 md:grid-cols-3">
          {problems.map((problem, i) => (
            <motion.div
              key={problem.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="rounded-3xl border border-gray-100 bg-gradient-to-b from-white to-gray-50/50 p-6 sm:p-8 transition-all hover:shadow-lg hover:-translate-y-1"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-sm">
                <problem.icon size={22} />
              </div>
              <h3 className="mb-3 text-lg sm:text-xl font-semibold text-gray-900">
                {problem.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-gray-600">
                {problem.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

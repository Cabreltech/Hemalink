"use client";

import React from "react";
import { motion } from "framer-motion";

export const steps = [
  {
    number: "01",
    title: "A hospital needs blood",
    description:
      "They make a request on Hemalink. We instantly see what's needed and where.",
  },
  {
    number: "02",
    title: "Hemalink finds the answer",
    description:
      "Our system finds the closest verified donor — or dispatches the fittest rider to fetch from another hospital.",
  },
  {
    number: "03",
    title: "A hero moves",
    description:
      "The donor arrives, or the rider rides. Real-time tracking keeps everyone informed.",
  },
  {
    number: "04",
    title: "A life is saved",
    description:
      "Blood reaches the patient. The patient's family pays through the hospital. Everyone moves on — safely.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-red-600">
            How It Works
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            From request to rescue — in four steps.
          </h2>
        </motion.div>

        <div className="mt-12 sm:mt-16 space-y-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col gap-3 sm:gap-4 rounded-3xl border border-gray-100 bg-gradient-to-r from-white to-rose-50/30 p-6 sm:p-7 md:flex-row md:items-center md:gap-8 transition-all hover:shadow-md"
            >
              <span className="text-3xl font-bold text-rose-300 md:text-4xl shrink-0 font-mono">
                {step.number}
              </span>
              <div>
                <h3 className="mb-1 text-lg sm:text-xl font-semibold text-gray-900">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

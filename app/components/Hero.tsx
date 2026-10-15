"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import RoleModal from "./RoleModal";

export default function Hero() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-rose-50 via-white to-white pt-32 pb-24">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-red-100/50 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 py-1.5 text-xs sm:text-sm font-medium text-rose-700 shadow-sm"
          >
            <Heart size={14} fill="currentColor" />
            Every drop counts. Every second matters.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight tracking-tight text-gray-900"
          >
            When blood runs low,
            <br />
            <span className="bg-gradient-to-r from-red-500 to-rose-600 bg-clip-text text-transparent">
              heroes run fast.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-gray-600"
          >
            Hemalink connects hospitals, donors, and riders in real time — so
            that when a life hangs in the balance, help is always just around
            the corner.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 sm:mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:shadow-xl hover:brightness-110 active:scale-95"
            >
              Join the Community
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href="#solution"
              className="flex w-full sm:w-auto items-center justify-center rounded-full border border-gray-200 bg-white px-8 py-4 text-base font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 active:scale-95"
            >
              Learn How It Works
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 sm:mt-16 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-3 text-xs sm:text-sm text-gray-400"
          >
            <span>Trusted by hospitals</span>
            <span className="hidden h-1 w-1 rounded-full bg-gray-300 md:block" />
            <span>Verified donors only</span>
            <span className="hidden h-1 w-1 rounded-full bg-gray-300 md:block" />
            <span>Real-time tracking</span>
          </motion.div>
        </div>
      </section>
      <RoleModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

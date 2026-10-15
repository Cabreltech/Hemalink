"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import RoleModal from "./RoleModal";

export default function CTASection() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="bg-gradient-to-b from-rose-50/30 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight"
          >
            Someone, somewhere, is waiting.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mx-auto mt-4 sm:mt-5 max-w-xl text-base sm:text-lg text-gray-600 leading-relaxed"
          >
            Whether you're a hospital, a donor, or a rider — you have a role to
            play. Join Hemalink and become part of the answer.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 sm:mt-10"
          >
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-500 to-rose-600 px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:shadow-xl hover:brightness-110 active:scale-95"
            >
              Create Your Account
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>
      </section>
      <RoleModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}

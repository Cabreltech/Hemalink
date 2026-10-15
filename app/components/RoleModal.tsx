"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Building2, Heart } from "lucide-react";
import Link from "next/link";
import { roles, Role } from "@/lib/roles";

const iconMap = {
  hospital: Building2,
  heart: Heart,
} as const;

export interface RoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole?: (roleId: Role["id"]) => void;
}

export default function RoleModal({ isOpen, onClose, onSelectRole }: RoleModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-5 top-5 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="mb-6 sm:mb-8 text-center pt-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                How would you like to join Hemalink?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-500">
                Every role plays a part in saving lives. Choose yours.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {roles.map((role) => {
                const Icon = iconMap[role.icon as keyof typeof iconMap];
                return (
                  <Link
                    key={role.id}
                    href={role.href}
                    onClick={() => {
                      if (onSelectRole) onSelectRole(role.id);
                      onClose();
                    }}
                    className="group relative flex flex-col items-center rounded-2xl border border-gray-200 p-6 text-center transition-all hover:border-transparent hover:shadow-xl hover:-translate-y-1"
                  >
                    <div
                      className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${role.accent} text-white shadow-lg transition-transform group-hover:scale-110`}
                    >
                      {Icon && <Icon size={26} />}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-900">
                      {role.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-500">
                      {role.description}
                    </p>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

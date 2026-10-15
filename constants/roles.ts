export const roles = [
  {
    id: "hospital",
    title: "Hospital",
    description:
      "Register your facility to request blood, track deliveries in real-time, and connect with verified donors in your area.",
    icon: "hospital",
    href: "/signup/hospital",
    accent: "from-red-500 to-rose-600",
  },
  {
    id: "donor",
    title: "Donor",
    description:
      "Become a lifesaver. Join our community of heroes and be there when someone nearby needs you most.",
    icon: "heart",
    href: "/signup/donor",
    accent: "from-rose-500 to-pink-600",
  },
] as const;

export type Role = (typeof roles)[number];
export type RoleId = Role['id'];

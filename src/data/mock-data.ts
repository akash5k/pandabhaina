export type PandaStatus = "VERIFIED" | "PENDING_REVIEW" | "INACTIVE";
export type UserStatus = "ACTIVE" | "INVITED";
export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface PandaReviewItem {
  id: string;
  reviewerName: string;
  ceremony: string;
  city: string;
  rating: number;
  comment: string;
}

export interface PandaItem {
  id: string;
  slug: string;
  name: string;
  phone: string;
  city: string;
  experienceYears: number;
  languages: string[];
  services: string[];
  shortBio: string;
  bio: string;
  imageUrl: string;
  status: PandaStatus;
  rating: number;
  reviewCount: number;
  reviews: PandaReviewItem[];
}

export interface DevoteeUserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  bookingsCount: number;
  status: UserStatus;
}

export interface BookingRequestItem {
  id: string;
  devoteeName: string;
  ceremony: string;
  assignedPanda: string;
  pandaId: string;
  city: string;
  date: string;
  status: BookingStatus;
  notes?: string;
}

export const PANDAS: PandaItem[] = [
  {
    id: "panda-1",
    slug: "pandit-raghunath-mishra",
    name: "Pandit Raghunath Mishra",
    phone: "+91 94370 12345",
    city: "Puri",
    experienceYears: 18,
    languages: ["Odia", "Sanskrit", "Hindi"],
    services: [
      "Satyanarayana Puja",
      "Vivaha Samskara",
      "Griha Pravesh",
      "Namakarana",
      "Sradha & Tarpan",
    ],
    shortBio:
      "Vedic rituals, Satyanarayana Puja, and traditional Odia Vivaha Samskara ceremonies.",
    bio: "Rooted in the sacred temple traditions of Puri, Pandit Raghunath Mishra guides families through authentic household and temple-inspired rituals with clarity, patience, and devotion.",
    imageUrl: "/images/02_find_panda_0.jpg",
    status: "VERIFIED",
    rating: 4.9,
    reviewCount: 18,
    reviews: [
      {
        id: "rev-1",
        reviewerName: "Subham Mohanty",
        ceremony: "Griha Pravesh",
        city: "Bhubaneswar",
        rating: 5,
        comment:
          "Pandit ji arrived well ahead of the muhurat and explained every mantra and ritual step to our family in Odia. The entire Griha Pravesh felt peaceful and deeply authentic.",
      },
      {
        id: "rev-2",
        reviewerName: "Lopamudra Patnaik",
        ceremony: "Satyanarayana Puja",
        city: "Cuttack",
        rating: 5,
        comment:
          "Very clear communication regarding the samagri list beforehand. His calm presence and traditional chanting made our family's Satyanarayana Puja memorable.",
      },
    ],
  },
  {
    id: "panda-2",
    slug: "acharya-debabrata-panda",
    name: "Acharya Debabrata Panda",
    phone: "+91 94371 22480",
    city: "Bhubaneswar",
    experienceYears: 14,
    languages: ["Odia", "Hindi", "Sanskrit"],
    services: [
      "Griha Pravesh",
      "Vastu Shanti",
      "Satyanarayana Puja",
      "Ganapati Homa",
    ],
    shortBio:
      "Griha Pravesh, Vastu Shanti, and household Satyanarayana Puja across Bhubaneswar.",
    bio: "Trained in traditional Veda Pathashalas, Acharya Debabrata Panda specializes in housewarming rituals, Vastu Shanti homas, and serene family pujas across Bhubaneswar.",
    imageUrl: "/images/02_find_panda_1.jpg",
    status: "VERIFIED",
    rating: 4.8,
    reviewCount: 12,
    reviews: [
      {
        id: "rev-3",
        reviewerName: "Ananya Sahoo",
        ceremony: "Vastu Shanti",
        city: "Bhubaneswar",
        rating: 5,
        comment:
          "Punctual, respectful, and guided our entire family step-by-step during our new home Griha Pravesh.",
      },
    ],
  },
  {
    id: "panda-3",
    slug: "pandit-subash-chandra-dash",
    name: "Pandit Subash Chandra Dash",
    phone: "+91 99370 55102",
    city: "Cuttack",
    experienceYears: 11,
    languages: ["Odia", "Sanskrit"],
    services: [
      "Rudrabhishekam",
      "Chandi Path",
      "Navagraha Shanti",
      "Satyanarayana Puja",
    ],
    shortBio:
      "Rudrabhishekam, Chandi Path, and Navagraha Shanti rituals with traditional Odia panchangam.",
    bio: "Serving devotees across Cuttack and coastal Odisha, Pandit Subash Chandra Dash brings deep knowledge of Shaiva and Shakta traditions, Chandi Path, and Rudrabhishekam.",
    imageUrl: "/images/02_find_panda_2.jpg",
    status: "PENDING_REVIEW",
    rating: 4.9,
    reviewCount: 9,
    reviews: [
      {
        id: "rev-4",
        reviewerName: "Bikash Rout",
        ceremony: "Rudrabhishekam",
        city: "Cuttack",
        rating: 5,
        comment:
          "Authentic Vedic pronunciation and seamless coordination for our Maha Shivaratri Rudrabhishekam.",
      },
    ],
  },
];

export const DEVOTEE_USERS: DevoteeUserItem[] = [
  {
    id: "usr-1",
    name: "Subham Mohanty",
    email: "subham.mohanty@example.in",
    phone: "+91 98610 44120",
    city: "Bhubaneswar",
    bookingsCount: 3,
    status: "ACTIVE",
  },
  {
    id: "usr-2",
    name: "Lopamudra Patnaik",
    email: "lopamudra.p@example.in",
    phone: "+91 94372 88219",
    city: "Cuttack",
    bookingsCount: 2,
    status: "ACTIVE",
  },
  {
    id: "usr-3",
    name: "Bikash Rout",
    email: "bikash.rout@example.in",
    phone: "+91 99371 55091",
    city: "Puri",
    bookingsCount: 1,
    status: "ACTIVE",
  },
  {
    id: "usr-4",
    name: "Ananya Sahoo",
    email: "ananya.sahoo@example.in",
    phone: "+91 91780 30114",
    city: "Sambalpur",
    bookingsCount: 0,
    status: "INVITED",
  },
];

export const BOOKING_REQUESTS: BookingRequestItem[] = [
  {
    id: "bk-1",
    devoteeName: "Subham Mohanty",
    ceremony: "Griha Pravesh",
    assignedPanda: "Acharya Debabrata Panda",
    pandaId: "panda-2",
    city: "Bhubaneswar",
    date: "22 Dec 2026",
    status: "PENDING",
    notes: "Morning muhurat around 8:30 AM, Patia.",
  },
  {
    id: "bk-2",
    devoteeName: "Lopamudra Patnaik",
    ceremony: "Satyanarayana Puja",
    assignedPanda: "Pandit Raghunath Mishra",
    pandaId: "panda-1",
    city: "Cuttack",
    date: "24 Dec 2026",
    status: "CONFIRMED",
    notes: "Evening puja for family anniversary.",
  },
  {
    id: "bk-3",
    devoteeName: "Bikash Rout",
    ceremony: "Rudrabhishekam",
    assignedPanda: "Pandit Subash Chandra Dash",
    pandaId: "panda-3",
    city: "Puri",
    date: "26 Dec 2026",
    status: "PENDING",
    notes: "Please share samagri checklist.",
  },
  {
    id: "bk-4",
    devoteeName: "Prakash Swain",
    ceremony: "Annaprashana",
    assignedPanda: "Pandit Raghunath Mishra",
    pandaId: "panda-1",
    city: "Bhubaneswar",
    date: "12 Dec 2026",
    status: "COMPLETED",
    notes: "Completed smoothly with family.",
  },
];

export const ADMIN_KPI_METRICS = [
  {
    label: "Registered Pandas",
    value: "42",
    subtext: "6 pending verification",
    accent: "primary" as const,
  },
  {
    label: "Active Devotees",
    value: "318",
    subtext: "Across 14 Odisha cities",
    accent: "muted" as const,
  },
  {
    label: "Pending Bookings",
    value: "14",
    subtext: "Awaiting Panda confirmation",
    accent: "tertiary" as const,
  },
  {
    label: "Completed Pujas",
    value: "89",
    subtext: "This month",
    accent: "muted" as const,
  },
];

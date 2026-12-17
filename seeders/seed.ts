import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { generateSalt, hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Panda Bhaina database...");

  const defaultSalt = generateSalt();
  const defaultPasswordHash = hashPassword("Panda@123", defaultSalt);
  const adminSalt = generateSalt();
  const adminPasswordHash = hashPassword("Admin@123", adminSalt);

  // 1. Admin User (idempotent via upsert on unique email)
  const admin = await prisma.user.upsert({
    where: { email: "admin@pandabhaina.in" },
    update: {
      name: "Panda Bhaina Admin",
      userType: "ADMIN",
      status: "ACTIVE",
    },
    create: {
      name: "Panda Bhaina Admin",
      email: "admin@pandabhaina.in",
      phone: "+91 94370 00001",
      city: "Bhubaneswar",
      passwordSalt: adminSalt,
      passwordHash: adminPasswordHash,
      userType: "ADMIN",
      status: "ACTIVE",
    },
  });

  // 1b. Language Masters (idempotent)
  const languageSeeds = [
    { name: "Odia", slug: "odia" },
    { name: "Sanskrit", slug: "sanskrit" },
    { name: "Hindi", slug: "hindi" },
    { name: "English", slug: "english" },
    { name: "Bengali", slug: "bengali" },
    { name: "Telugu", slug: "telugu" },
  ];
  const languageIdByName = new Map<string, number>();
  for (const [idx, lang] of languageSeeds.entries()) {
    const createdLang = await prisma.languageMaster.upsert({
      where: { slug: lang.slug },
      update: { name: lang.name, displayOrder: idx + 1, isActive: true, activeStatus: 1 },
      create: { ...lang, displayOrder: idx + 1, isActive: true, activeStatus: 1 },
    });
    languageIdByName.set(lang.name, createdLang.id);
  }

  // 2. Pandas / Pujaris (idempotent via upsert on unique email & slug)
  const pandaSeeds = [
    {
      name: "Pandit Raghunath Mishra",
      email: "raghunath.mishra@pandabhaina.in",
      phone: "+91 94370 12345",
      city: "Puri",
      status: "ACTIVE" as const,
      slug: "pandit-raghunath-mishra",
      experienceYears: 18,
      languages: ["Odia", "Sanskrit", "Hindi"],
      services: [
        "Satyanarayana Puja",
        "Vivaha Samskara",
        "Griha Pravesh",
        "Namakarana",
        "Sradha & Tarpan",
      ],
      bio: "Rooted in the sacred temple traditions of Puri, Pandit Raghunath Mishra guides families through authentic household and temple-inspired rituals with clarity, patience, and devotion.",
      imageUrl: "/images/02_find_panda_0.jpg",
    },
    {
      name: "Acharya Debabrata Panda",
      email: "debabrata.panda@pandabhaina.in",
      phone: "+91 94371 22480",
      city: "Bhubaneswar",
      status: "ACTIVE" as const,
      slug: "acharya-debabrata-panda",
      experienceYears: 14,
      languages: ["Odia", "Hindi", "Sanskrit"],
      services: [
        "Griha Pravesh",
        "Vastu Shanti",
        "Satyanarayana Puja",
        "Ganapati Homa",
      ],
      bio: "Trained in traditional Veda Pathashalas, Acharya Debabrata Panda specializes in housewarming rituals, Vastu Shanti homas, and serene family pujas across Bhubaneswar.",
      imageUrl: "/images/02_find_panda_1.jpg",
    },
    {
      name: "Pandit Subash Chandra Dash",
      email: "subash.dash@pandabhaina.in",
      phone: "+91 99370 55102",
      city: "Cuttack",
      status: "PENDING_REVIEW" as const,
      slug: "pandit-subash-chandra-dash",
      experienceYears: 11,
      languages: ["Odia", "Sanskrit"],
      services: [
        "Rudrabhishekam",
        "Chandi Path",
        "Navagraha Shanti",
        "Satyanarayana Puja",
      ],
      bio: "Serving devotees across Cuttack and coastal Odisha, Pandit Subash Chandra Dash brings deep knowledge of Shaiva and Shakta traditions, Chandi Path, and Rudrabhishekam.",
      imageUrl: "/images/02_find_panda_2.jpg",
    },
  ];

  const pandasBySlug = new Map<string, number>();

  for (const p of pandaSeeds) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {
        name: p.name,
        phone: p.phone,
        city: p.city,
        userType: "PANDA",
        status: p.status,
      },
      create: {
        name: p.name,
        email: p.email,
        phone: p.phone,
        city: p.city,
        passwordSalt: defaultSalt,
        passwordHash: defaultPasswordHash,
        userType: "PANDA",
        status: p.status,
      },
    });

    const languageIds = p.languages
      .map((name) => languageIdByName.get(name))
      .filter((id): id is number => typeof id === "number");

    await prisma.pandaProfile.upsert({
      where: { slug: p.slug },
      update: {
        experienceYears: p.experienceYears,
        languageIds,
        bio: p.bio,
        imageUrl: p.imageUrl,
      },
      create: {
        userId: user.id,
        slug: p.slug,
        experienceYears: p.experienceYears,
        languageIds,
        serviceIds: [],
        bio: p.bio,
        imageUrl: p.imageUrl,
      },
    });

    pandasBySlug.set(p.slug, user.id);
  }

  // 3. Devotee End Users (idempotent via upsert on unique email)
  const devoteeSeeds = [
    {
      name: "Subham Mohanty",
      email: "subham.mohanty@example.in",
      phone: "+91 98610 44120",
      city: "Bhubaneswar",
      status: "ACTIVE" as const,
    },
    {
      name: "Lopamudra Patnaik",
      email: "lopamudra.p@example.in",
      phone: "+91 94372 88219",
      city: "Cuttack",
      status: "ACTIVE" as const,
    },
    {
      name: "Bikash Rout",
      email: "bikash.rout@example.in",
      phone: "+91 99371 55091",
      city: "Puri",
      status: "ACTIVE" as const,
    },
    {
      name: "Ananya Sahoo",
      email: "ananya.sahoo@example.in",
      phone: "+91 91780 30114",
      city: "Sambalpur",
      status: "ACTIVE" as const,
    },
  ];

  const devoteesByEmail = new Map<string, number>();

  for (const d of devoteeSeeds) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {
        name: d.name,
        phone: d.phone,
        city: d.city,
        userType: "END_USER",
        status: d.status,
      },
      create: {
        name: d.name,
        email: d.email,
        phone: d.phone,
        city: d.city,
        passwordSalt: defaultSalt,
        passwordHash: defaultPasswordHash,
        userType: "END_USER",
        status: d.status,
      },
    });
    devoteesByEmail.set(d.email, user.id);
  }

  // 4. Booking Requests (idempotent via deterministic UUIDs)
  const bookings = [
    {
      uuid: "11111111-1111-4111-8111-111111111101",
      devoteeName: "Subham Mohanty",
      devoteePhone: "+91 98610 44120",
      city: "Bhubaneswar",
      ceremony: "Griha Pravesh",
      preferredDate: new Date("2026-12-22T08:30:00Z"),
      notes: "Morning muhurat around 8:30 AM, Patia.",
      status: "PENDING" as const,
      devoteeId: devoteesByEmail.get("subham.mohanty@example.in") ?? null,
      pandaId: pandasBySlug.get("acharya-debabrata-panda") ?? null,
    },
    {
      uuid: "11111111-1111-4111-8111-111111111102",
      devoteeName: "Lopamudra Patnaik",
      devoteePhone: "+91 94372 88219",
      city: "Cuttack",
      ceremony: "Satyanarayana Puja",
      preferredDate: new Date("2026-12-24T17:00:00Z"),
      notes: "Evening puja for family anniversary.",
      status: "CONFIRMED" as const,
      devoteeId: devoteesByEmail.get("lopamudra.p@example.in") ?? null,
      pandaId: pandasBySlug.get("pandit-raghunath-mishra") ?? null,
    },
    {
      uuid: "11111111-1111-4111-8111-111111111103",
      devoteeName: "Bikash Rout",
      devoteePhone: "+91 99371 55091",
      city: "Puri",
      ceremony: "Rudrabhishekam",
      preferredDate: new Date("2026-12-26T07:00:00Z"),
      notes: "Please share samagri checklist.",
      status: "PENDING" as const,
      devoteeId: devoteesByEmail.get("bikash.rout@example.in") ?? null,
      pandaId: pandasBySlug.get("pandit-subash-chandra-dash") ?? null,
    },
  ];

  for (const b of bookings) {
    await prisma.bookingRequest.upsert({
      where: { uuid: b.uuid },
      update: { status: b.status, notes: b.notes },
      create: b,
    });
  }

  // 5. Panda Reviews (idempotent via deterministic UUIDs)
  const raghunathId = pandasBySlug.get("pandit-raghunath-mishra");
  if (raghunathId) {
    const reviews = [
      {
        uuid: "22222222-2222-4222-8222-222222222201",
        pandaId: raghunathId,
        reviewerId: devoteesByEmail.get("subham.mohanty@example.in") ?? null,
        reviewerName: "Subham Mohanty",
        ceremony: "Griha Pravesh",
        city: "Bhubaneswar",
        rating: 5,
        status: "APPROVED" as const,
        comment:
          "Pandit ji arrived well ahead of the muhurat and explained every mantra and ritual step to our family in Odia.",
      },
      {
        uuid: "22222222-2222-4222-8222-222222222202",
        pandaId: raghunathId,
        reviewerId: devoteesByEmail.get("lopamudra.p@example.in") ?? null,
        reviewerName: "Lopamudra Patnaik",
        ceremony: "Satyanarayana Puja",
        city: "Cuttack",
        rating: 5,
        status: "APPROVED" as const,
        comment:
          "Very clear communication regarding the samagri list beforehand. Calm presence and traditional chanting.",
      },
    ];

    for (const r of reviews) {
      await prisma.pandaReview.upsert({
        where: { uuid: r.uuid },
        update: { comment: r.comment, rating: r.rating, status: r.status },
        create: r,
      });
    }
  }

  // 6. Ceremony Category Masters & Ceremony Masters
  const categorySeeds = [
    {
      name: "Festivals & Vrat Pujas",
      slug: "festivals-vrat-pujas",
      description: "Auspicious family vratas, katha, and seasonal pujas.",
    },
    {
      name: "Griha & Vastu Pujas",
      slug: "griha-vastu-pujas",
      description: "Housewarming, Vastu Shanti, and sacred space purification.",
    },
    {
      name: "Vedic Homa & Abhishekam",
      slug: "vedic-homa-abhishekam",
      description: "Rudrabhishekam, Chandi Path, and Navagraha homa rituals.",
    },
    {
      name: "Life Samskaras & Family",
      slug: "life-samskaras-family",
      description: "Traditional Vedic samskaras from naming to marriage.",
    },
  ];

  const categoriesBySlug = new Map<string, number>();
  for (const [idx, cat] of categorySeeds.entries()) {
    const createdCat = await prisma.ceremonyCategoryMaster.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        displayOrder: idx + 1,
        isActive: true,
      },
      create: { ...cat, displayOrder: idx + 1 },
    });
    categoriesBySlug.set(cat.slug, createdCat.id);
  }

  const ceremonies = [
    {
      name: "Satyanarayana Puja",
      slug: "satyanarayana-puja",
      categorySlug: "festivals-vrat-pujas",
      description:
        "Sacred katha and puja seeking blessings of Lord Vishnu for family harmony and prosperity.",
      suggestedDakshina: 1500,
      samagriList: ["Kalasha & Coconut", "Tulsi Leaves", "Panchamrita", "Suji Halwa Prasad", "Camphor & Incense"],
    },
    {
      name: "Griha Pravesh",
      slug: "griha-pravesh",
      categorySlug: "griha-vastu-pujas",
      description:
        "Traditional housewarming ceremony with Kalasha Sthapana and Vastu prayers before moving in.",
      suggestedDakshina: 3100,
      samagriList: ["Brass Kalasha", "Mango Leaves", "Navadhanya", "Homa Samagri", "Ghee & Flowers"],
    },
    {
      name: "Vastu Shanti",
      slug: "vastu-shanti",
      categorySlug: "griha-vastu-pujas",
      description:
        "Vedic homa and directional blessings to harmonize positive energy in a home or workplace.",
      suggestedDakshina: 2500,
      samagriList: ["Homa Kund & Wood", "Pure Ghee", "White Mustard", "Betel Leaves & Nuts"],
    },
    {
      name: "Rudrabhishekam",
      slug: "rudrabhishekam",
      categorySlug: "vedic-homa-abhishekam",
      description:
        "Vedic Rudra chanting with Panchamrita abhishekam to Lord Shiva for peace and wellbeing.",
      suggestedDakshina: 2100,
      samagriList: ["Bel Patra", "Raw Milk & Curd", "Honey & Sugar", "Dhatura & White Flowers"],
    },
    {
      name: "Chandi Path",
      slug: "chandi-path",
      categorySlug: "vedic-homa-abhishekam",
      description:
        "Recitation of Devi Mahatmyam seeking strength, protection, and spiritual grace.",
      suggestedDakshina: 3500,
      samagriList: ["Red Hibiscus Flowers", "Sindoor & Kumkum", "Panchameva", "Ghee Diya"],
    },
    {
      name: "Vivaha Samskara",
      slug: "vivaha-samskara",
      categorySlug: "life-samskaras-family",
      description:
        "Complete traditional Odia Vedic wedding rituals, Saptapadi, and homa.",
      suggestedDakshina: 7500,
      samagriList: ["Homa Samagri", "Garlands", "Kanyadaan Cloth", "Turmeric & Sandalwood Paste"],
    },
    {
      name: "Namakarana",
      slug: "namakarana",
      categorySlug: "life-samskaras-family",
      description:
        "Sacred baby naming ceremony with panchangam nakshatra blessings.",
      suggestedDakshina: 1100,
      samagriList: ["Panchamrita", "Akshata (Raw Rice)", "Flowers & Diya", "New Baby Clothes"],
    },
    {
      name: "Annaprashana",
      slug: "annaprashana",
      categorySlug: "life-samskaras-family",
      description:
        "Auspicious first solid-food ceremony for infants with family prayers.",
      suggestedDakshina: 1100,
      samagriList: ["Sweet Kheer", "Silver Spoon", "Tulsi & Flowers", "Ghee Lamp"],
    },
  ];
  const ceremonyIdByName = new Map<string, number>();
  for (const [idx, c] of ceremonies.entries()) {
    const categoryId = categoriesBySlug.get(c.categorySlug) ?? null;
    const createdCeremony = await prisma.ceremonyMaster.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        description: c.description,
        samagriList: c.samagriList,
        suggestedDakshina: c.suggestedDakshina,
        categoryId,
        displayOrder: idx + 1,
        isActive: true,
      },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        samagriList: c.samagriList,
        suggestedDakshina: c.suggestedDakshina,
        categoryId,
        displayOrder: idx + 1,
        isActive: true,
      },
    });
    ceremonyIdByName.set(c.name, createdCeremony.id);
  }

  for (const p of pandaSeeds) {
    const serviceIds = p.services
      .map((name) => ceremonyIdByName.get(name))
      .filter((id): id is number => typeof id === "number");
    await prisma.pandaProfile.update({
      where: { slug: p.slug },
      data: { serviceIds },
    });
  }

  // 7. Location Masters
  const locations = [
    { name: "Bhubaneswar", slug: "bhubaneswar", district: "Khordha" },
    { name: "Puri", slug: "puri", district: "Puri" },
    { name: "Cuttack", slug: "cuttack", district: "Cuttack" },
    { name: "Sambalpur", slug: "sambalpur", district: "Sambalpur" },
  ];
  for (const [idx, loc] of locations.entries()) {
    await prisma.locationMaster.upsert({
      where: { slug: loc.slug },
      update: {
        name: loc.name,
        district: loc.district,
        displayOrder: idx + 1,
        isActive: true,
      },
      create: { ...loc, displayOrder: idx + 1 },
    });
  }

  // 8. Booking Slot Masters
  const slots = [
    { label: "Morning Muhurat", startTime: "06:00 AM", endTime: "09:00 AM" },
    { label: "Midday Puja", startTime: "09:30 AM", endTime: "12:30 PM" },
    { label: "Afternoon", startTime: "02:00 PM", endTime: "04:30 PM" },
    { label: "Evening Sandhya", startTime: "05:00 PM", endTime: "08:00 PM" },
  ];
  for (const [idx, s] of slots.entries()) {
    await prisma.bookingSlotMaster.upsert({
      where: { label: s.label },
      update: {
        startTime: s.startTime,
        endTime: s.endTime,
        displayOrder: idx + 1,
        isActive: true,
      },
      create: { ...s, displayOrder: idx + 1 },
    });
  }

  console.log(
    `Seed complete: Admin(${admin.email}), ${pandaSeeds.length} Pandas, ${devoteeSeeds.length} Devotees, ${bookings.length} Bookings.`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

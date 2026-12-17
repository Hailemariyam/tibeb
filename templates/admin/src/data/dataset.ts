import {
  paymentMethods,
  salesChannels,
  type ActivityEvent,
  type Collection,
  type Customer,
  type CustomerSegment,
  type Dataset,
  type Order,
  type OrderLine,
  type OrderStatus,
  type PaymentMethod,
  type Product,
  type SalesChannel,
  type TeamMember,
} from "./types.js";

/** A small seeded random generator, so the sample data is the same on every visit and in tests. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T;
  const weighted = <T>(items: ReadonlyArray<readonly [T, number]>): T => {
    const total = items.reduce((sum, [, weight]) => sum + weight, 0);
    let roll = next() * total;
    for (const [item, weight] of items) {
      roll -= weight;
      if (roll <= 0) return item;
    }
    return items[items.length - 1]![0];
  };
  return { next, int, pick, weighted };
}

const DAY = 86_400_000;

const productCatalog: ReadonlyArray<[string, Collection, number, number]> = [
  ["Yirgacheffe Grand Cru, 250 g", "Coffee", 1_450, 28],
  ["Guji Natural Reserve, 250 g", "Coffee", 1_380, 32],
  ["Sidama Honey Process, 500 g", "Coffee", 2_600, 38],
  ["Harar Longberry Heritage, 250 g", "Coffee", 1_520, 24],
  ["Jebena Ceremony Set", "Coffee", 6_800, 18],
  ["Hand-thrown Sini Cups, set of 6", "Coffee", 2_250, 14],
  ["Habesha Kemis, Tilet Border", "Textiles", 18_500, 340],
  ["Netela Shawl, Gold Thread", "Textiles", 4_200, 46],
  ["Gabi Wool Blanket", "Textiles", 7_900, 205],
  ["Menen Silk Scarf", "Textiles", 3_600, 320],
  ["Kuta Throw, Handwoven", "Textiles", 6_400, 190],
  ["Lalibela Cross Pendant, 18k", "Jewelry", 42_000, 42],
  ["Telsum Silver Cuff", "Jewelry", 12_500, 210],
  ["Gondar Filigree Earrings", "Jewelry", 9_800, 48],
  ["Coptic Cross Ring, Sterling", "Jewelry", 7_400, 200],
  ["Amber Bead Necklace", "Jewelry", 5_900, 30],
  ["Addis Weekender Bag", "Leather", 24_000, 25],
  ["Bole Tote, Sheepskin", "Leather", 11_200, 20],
  ["Card Holder, Saddle Tan", "Leather", 2_400, 30],
  ["Entoto Messenger Bag", "Leather", 15_800, 16],
  ["Woven Leather Belt", "Leather", 3_100, 22],
  ["Mesob Basket, Natural", "Home", 5_600, 36],
  ["Agelgil Leather Basket", "Home", 4_800, 28],
  ["Brass Etan Incense Burner", "Home", 3_900, 44],
  ["Woven Wall Plates, set of 3", "Home", 4_400, 12],
  ["Tej Glass Berele, pair", "Home", 1_900, 190],
];

// prettier-ignore
const firstNames = [
  "Abebe", "Almaz", "Amanuel", "Bethlehem", "Biruk", "Dawit", "Eden", "Elias", "Fikirte", "Genet",
  "Hana", "Helen", "Kaleb", "Kidist", "Liya", "Mahlet", "Meron", "Mekdes", "Natnael", "Rahel",
  "Robel", "Samuel", "Selam", "Sara", "Tigist", "Tsion", "Yared", "Yonas", "Feven", "Hiwot",
  "Lidya", "Abel", "Henok", "Nahom", "Ruth", "Saron", "Yohannes", "Tewodros", "Mulugeta", "Zewditu",
];
// prettier-ignore
const lastNames = [
  "Bekele", "Tesfaye", "Haile", "Girma", "Alemu", "Kebede", "Tadesse", "Assefa", "Mengistu",
  "Worku", "Gebre", "Wolde", "Desta", "Ayele", "Getachew", "Negash", "Abera", "Lemma", "Mekonnen",
  "Tekle",
];
const cities: ReadonlyArray<readonly [[string, string], number]> = [
  [["Addis Ababa", "Ethiopia"], 46],
  [["Hawassa", "Ethiopia"], 7],
  [["Bahir Dar", "Ethiopia"], 7],
  [["Adama", "Ethiopia"], 6],
  [["Dire Dawa", "Ethiopia"], 5],
  [["Gondar", "Ethiopia"], 5],
  [["Mekelle", "Ethiopia"], 4],
  [["Jimma", "Ethiopia"], 3],
  [["Washington, D.C.", "United States"], 6],
  [["London", "United Kingdom"], 4],
  [["Dubai", "United Arab Emirates"], 4],
  [["Toronto", "Canada"], 3],
];

const teamSeed: ReadonlyArray<[string, TeamMember["role"], string]> = [
  ["Selamawit Getachew", "Owner", "Addis Ababa"],
  ["Hana Tesfaye", "Admin", "Addis Ababa"],
  ["Dawit Mengistu", "Manager", "Bole boutique"],
  ["Meron Haile", "Manager", "Piassa boutique"],
  ["Yonas Girma", "Fulfillment", "Kality warehouse"],
  ["Tsion Alemu", "Fulfillment", "Kality warehouse"],
  ["Abel Tadesse", "Fulfillment", "Kality warehouse"],
  ["Liya Mengistu", "Support", "Remote, Hawassa"],
  ["Robel Assefa", "Support", "Addis Ababa"],
  ["Mahlet Worku", "Analyst", "Addis Ababa"],
  ["Natnael Kebede", "Support", "Remote, Bahir Dar"],
  ["Feven Desta", "Manager", "Online store"],
];

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function statusForAge(days: number, random: ReturnType<typeof createRandom>): OrderStatus {
  if (days < 1)
    return random.weighted([
      ["pending", 4],
      ["paid", 5],
      ["processing", 2],
    ] as const);
  if (days < 4)
    return random.weighted([
      ["paid", 2],
      ["processing", 5],
      ["shipped", 4],
      ["cancelled", 0.4],
    ] as const);
  if (days < 10)
    return random.weighted([
      ["shipped", 4],
      ["delivered", 6],
      ["refunded", 0.3],
      ["cancelled", 0.3],
    ] as const);
  return random.weighted([
    ["delivered", 20],
    ["refunded", 0.8],
    ["cancelled", 0.6],
  ] as const);
}

/**
 * Builds the sample store: products, customers, six months of orders, the team and recent
 * activity, relative to `now`. The same seed always gives the same data.
 */
export function createDataset(now = new Date(), seed = 20_261_214): Dataset {
  const random = createRandom(seed);
  const at = (msAgo: number) => new Date(now.getTime() - msAgo).toISOString();

  const products: Product[] = productCatalog.map(([name, collection, price, hue], index) => {
    const stock = random.weighted([
      [random.int(0, 4), 1.5],
      [random.int(5, 18), 3],
      [random.int(19, 140), 8],
    ] as const);
    return {
      id: `prd-${slug(name)}`,
      sku: `AA-${collection.slice(0, 3).toUpperCase()}-${String(101 + index)}`,
      name,
      collection,
      price,
      stock,
      reorderPoint: collection === "Jewelry" || collection === "Leather" ? 4 : 12,
      soldLast30Days: 0,
      rating: Math.round((4 + random.next()) * 10) / 10,
      status: index === 25 ? "draft" : index === 20 ? "archived" : "active",
      hue,
    };
  });
  const sellable = products.filter((product) => product.status === "active");

  const customers: Customer[] = Array.from({ length: 240 }, (_, index) => {
    const first = random.pick(firstNames);
    const last = random.pick(lastNames);
    const [city, country] = random.weighted(cities);
    const joinedDaysAgo = random.int(5, 900);
    return {
      id: `cus-${String(1001 + index)}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${index % 7 === 0 ? String(index) : ""}@example.com`.toLowerCase(),
      phone:
        country === "Ethiopia"
          ? `+251 9${random.int(10, 99)} ${random.int(100, 999)} ${random.int(100, 999)}`
          : `+1 202 555 0${random.int(100, 199)}`,
      city,
      country,
      segment: "New",
      orders: 0,
      lifetimeValue: 0,
      joinedAt: at(joinedDaysAgo * DAY),
      lastOrderAt: null,
      marketingOptIn: random.next() > 0.35,
    };
  });

  // Orders grow over six months, with weekend and holiday peaks (Genna, Timket, Meskel).
  const orders: Order[] = [];
  for (let daysAgo = 182; daysAgo >= 0; daysAgo--) {
    const date = new Date(now.getTime() - daysAgo * DAY);
    const weekday = date.getUTCDay();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();
    const holiday =
      (month === 0 && day >= 1 && day <= 7) ||
      (month === 0 && day >= 15 && day <= 19) ||
      (month === 8 && day >= 20 && day <= 27) ||
      (month === 11 && day >= 18);
    const growth = 1 + (182 - daysAgo) / 260;
    const base = (weekday === 5 || weekday === 6 ? 9 : 6) * growth * (holiday ? 1.6 : 1);
    const count = Math.max(1, Math.round(base + random.int(-2, 3)));
    for (let n = 0; n < count; n++) {
      const customer = random.pick(customers);
      const lineCount = random.weighted([
        [1, 6],
        [2, 3],
        [3, 1.2],
        [4, 0.4],
      ] as const);
      const lines: OrderLine[] = [];
      for (let l = 0; l < lineCount; l++) {
        const product = random.pick(sellable);
        if (lines.some((line) => line.productId === product.id)) continue;
        lines.push({
          productId: product.id,
          name: product.name,
          quantity: product.collection === "Coffee" ? random.int(1, 4) : 1,
          unitPrice: product.price,
        });
      }
      const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
      const channel: SalesChannel = random.weighted([
        [salesChannels[0], 9],
        [salesChannels[1], 5],
        [salesChannels[2], 3],
        [salesChannels[3], 3],
        [salesChannels[4], 1],
      ] as const);
      const payment: PaymentMethod = random.weighted([
        [paymentMethods[0], 8],
        [paymentMethods[1], 5],
        [paymentMethods[2], customer.country === "Ethiopia" ? 2 : 12],
        [paymentMethods[3], channel === "Wholesale" ? 10 : 1],
        [paymentMethods[4], channel.endsWith("boutique") ? 4 : 0.1],
      ] as const);
      const shipping = channel.endsWith("boutique")
        ? 0
        : customer.country === "Ethiopia"
          ? 250
          : 3_400;
      const minutes = random.int(8 * 60, 21 * 60);
      const placed = new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) + minutes * 60_000,
      );
      // Orders "today" must not be in the future.
      const placedAt =
        placed.getTime() > now.getTime()
          ? new Date(now.getTime() - random.int(5, 600) * 60_000)
          : placed;
      const status = statusForAge(daysAgo, random);
      orders.push({
        id: "",
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        city: customer.city,
        placedAt: placedAt.toISOString(),
        channel,
        payment,
        status,
        lines,
        items: lines.reduce((sum, line) => sum + line.quantity, 0),
        subtotal,
        shipping,
        total: subtotal + shipping,
        ...(random.next() < 0.08
          ? {
              note: random.pick([
                "Gift wrap with a handwritten card, please.",
                "Deliver after 17:00.",
                "Customer will collect from Bole.",
                "Engraving: ለእናቴ (for my mother).",
              ]),
            }
          : {}),
      });
      if (status !== "cancelled" && status !== "refunded") {
        customer.orders += 1;
        customer.lifetimeValue += subtotal + shipping;
        if (!customer.lastOrderAt || customer.lastOrderAt < placedAt.toISOString()) {
          customer.lastOrderAt = placedAt.toISOString();
        }
        if (daysAgo <= 30) {
          for (const line of lines) {
            const product = products.find((item) => item.id === line.productId);
            if (product) product.soldLast30Days += line.quantity;
          }
        }
      }
    }
  }
  // Number orders in the order they were placed, then list the newest first.
  orders.sort((a, b) => a.placedAt.localeCompare(b.placedAt));
  orders.forEach((order, index) => {
    order.id = `AA-${String(10_001 + index)}`;
  });
  orders.reverse();

  for (const customer of customers) {
    const sinceLast = customer.lastOrderAt
      ? (now.getTime() - new Date(customer.lastOrderAt).getTime()) / DAY
      : Infinity;
    const segment: CustomerSegment =
      customer.lifetimeValue > 120_000
        ? "VIP"
        : sinceLast > 75 && customer.orders > 0
          ? "At risk"
          : customer.orders >= 4
            ? "Loyal"
            : "New";
    customer.segment = segment;
  }

  const team: TeamMember[] = teamSeed.map(([name, role, location], index) => ({
    id: `usr-${slug(name)}`,
    name,
    email: `${name.split(" ")[0]!.toLowerCase()}@aksumatelier.example`,
    role,
    location,
    status: index === 11 ? "invited" : index === 10 ? "suspended" : "active",
    online: index < 6 && index !== 3,
    lastActiveAt: at(random.int(1, 60 * 24 * 3) * 60_000),
    twoFactor: index !== 6 && index !== 9,
  }));

  const recent = orders.slice(0, 12);
  const activity: ActivityEvent[] = [
    {
      id: "act-1",
      actor: "Yonas Girma",
      action: "shipped",
      target: recent[2]?.id ?? "an order",
      href: `/orders/${recent[2]?.id ?? ""}`,
      at: at(6 * 60_000),
      tone: "success",
    },
    {
      id: "act-2",
      actor: "Liya Mengistu",
      action: "issued a refund on",
      target: orders.find((order) => order.status === "refunded")?.id ?? "an order",
      href: `/orders/${orders.find((order) => order.status === "refunded")?.id ?? ""}`,
      at: at(31 * 60_000),
      tone: "warning",
    },
    {
      id: "act-3",
      actor: "Dawit Mengistu",
      action: "restocked",
      target: "Habesha Kemis, Tilet Border",
      href: "/products",
      at: at(74 * 60_000),
      tone: "info",
    },
    {
      id: "act-4",
      actor: "Hana Tesfaye",
      action: "invited",
      target: "Feven Desta",
      href: "/team",
      at: at(3 * 3_600_000),
      tone: "neutral",
    },
    {
      id: "act-5",
      actor: "System",
      action: "flagged a payment on",
      target: recent[7]?.id ?? "an order",
      href: `/orders/${recent[7]?.id ?? ""}`,
      at: at(5 * 3_600_000),
      tone: "destructive",
    },
    {
      id: "act-6",
      actor: "Mahlet Worku",
      action: "exported",
      target: "the November sales report",
      href: "/analytics",
      at: at(26 * 3_600_000),
      tone: "neutral",
    },
  ];

  return { now, products, customers, orders, team, activity };
}

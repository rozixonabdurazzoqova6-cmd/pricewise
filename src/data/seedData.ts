import {
  ActivityEvent,
  AlertNotification,
  AlertRule,
  Competitor,
  CompetitorPriceEntry,
  IntegrationConfig,
  PricePoint,
  Product,
  ProfitScenario,
  Supplier,
  SupplierOffer,
  Workspace,
} from '../types';

function generateHistory(
  baseSupplier: number,
  bestSupplier: number,
  competitorAvg: number,
  yourSelling: number,
  trendFactor: number,
  seed: number
): PricePoint[] {
  const points: PricePoint[] = [];
  const totalDays = 90;
  const endDate = new Date('2026-12-08T12:00:00Z');

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(endDate.getDate() - i);
    const progress = (totalDays - 1 - i) / (totalDays - 1);
    const wave = Math.sin((i + seed * 3) * 0.35) * 0.025 + Math.cos((i + seed) * 0.17) * 0.015;
    const trendShift = (1 - progress) * trendFactor;

    const sAvg = Math.round((baseSupplier * (1 + trendShift + wave)) / 1000) * 1000;
    const bSup = Math.round((bestSupplier * (1 + trendShift * 1.15 + wave * 0.85)) / 1000) * 1000;
    const cAvg = Math.round((competitorAvg * (1 + trendShift * 0.65 + wave * 0.7)) / 1000) * 1000;

    points.push({
      date: d.toISOString().slice(0, 10),
      supplierAvg: sAvg,
      bestSupplier: Math.min(bSup, sAvg - 5000),
      competitorAvg: cAvg,
      yourSelling,
    });
  }
  return points;
}

export const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'ws-1',
    name: 'Algorix Savdo Markazi',
    industry: 'Elektronika va Texnika',
    location: "Toshkent, O'zbekiston",
    plan: 'Enterprise Market Desk',
  },
  {
    id: 'ws-2',
    name: 'Samarqand Ulgurji Ombori',
    industry: 'B2B Hududiy Distribyutsiya',
    location: "Samarqand, O'zbekiston",
    plan: 'Growth Intelligence',
  },
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'SilkRoad Distribution',
    contactPerson: 'Sardorbek Karimov',
    phone: '+998 71 200 44 10',
    email: 'orders@silkroad-dist.uz',
    telegram: '@silkroad_b2b',
    location: 'Toshkent · Sergeli Logistika Parki',
    minOrderQty: 10,
    deliveryDays: 1,
    deliveryConditions: 'Toshkent bo‘ylab shu kuni kuryer; viloyatlarga 24 soatda yetkazish',
    reliabilityRating: 4.9,
    paymentTerms: "15 kunlik muddat / Pul o'tkazish",
    verified: true,
  },
  {
    id: 'sup-2',
    name: 'Toshkent Tech Ulgurji',
    contactPerson: 'Dilnoza Abdullayeva',
    phone: '+998 71 234 88 92',
    email: 'wholesale@tashkenttech.uz',
    telegram: '@tashkent_tech_optom',
    location: 'Toshkent · Malika Savdo Hududi',
    minOrderQty: 5,
    deliveryDays: 1,
    deliveryConditions: "15M UZS dan yuqori buyurtmada bepul yetkazish; undan kamida 85,000 UZS",
    reliabilityRating: 4.7,
    paymentTerms: "Oldindan to'lov / 7 kunlik nasiya",
    verified: true,
  },
  {
    id: 'sup-3',
    name: 'Apex Electronics Import',
    contactPerson: 'Timur Rashidov',
    phone: '+998 90 912 31 04',
    email: 'supply@apeximport.uz',
    telegram: '@apex_electronics_uz',
    location: 'Toshkent · Chilonzor B4 Ombori',
    minOrderQty: 15,
    deliveryDays: 2,
    deliveryConditions: "To'g'ridan-to'g'ri import partiyalari; sug'urtalangan yetkazib berish",
    reliabilityRating: 4.8,
    paymentTerms: "50% oldindan / 50% yetkazilganda",
    verified: true,
  },
  {
    id: 'sup-4',
    name: 'EuroLink Supply Co.',
    contactPerson: 'Azizjon Mirzayev',
    phone: '+998 71 289 15 60',
    email: 'b2b@eurolinksupply.uz',
    telegram: '@eurolink_optom',
    location: 'Toshkent · Yashnobod Sanoat Zonasi',
    minOrderQty: 20,
    deliveryDays: 3,
    deliveryConditions: 'Haftalik jadval asosida yuklash; yirik partiyalarga chegirma',
    reliabilityRating: 4.5,
    paymentTerms: '30 kunlik shartnoma (Tasdiqlangan hamkorlar)',
    verified: true,
  },
  {
    id: 'sup-5',
    name: 'Orient Logistics Group',
    contactPerson: 'Bekzod Alimov',
    phone: '+998 93 511 09 77',
    email: 'desk@orientlogistics.uz',
    telegram: '@orient_wholesale_uz',
    location: 'Samarqand · Markaziy Kargo Terminali',
    minOrderQty: 8,
    deliveryDays: 2,
    deliveryConditions: 'Shaharlararo tezkor kargo; omborgacha yetkazish',
    reliabilityRating: 4.4,
    paymentTerms: "Oldindan to'lov / Hisob-faktura",
    verified: false,
  },
  {
    id: 'sup-6',
    name: 'Nordic Direct Trade',
    contactPerson: 'Madina Tursunova',
    phone: '+998 71 205 71 20',
    email: 'trade@nordicdirect.uz',
    telegram: '@nordicdirect_b2b',
    location: 'Toshkent · Yunusobod Depositi',
    minOrderQty: 12,
    deliveryDays: 2,
    deliveryConditions: 'Harorat nazorati ostida texnika yetkazish',
    reliabilityRating: 4.6,
    paymentTerms: '14 kunlik muddat / Korporativ karta',
    verified: true,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Bluetooth Quloqchin ANC Pro',
    sku: 'PW-AUD-401',
    category: 'Audio & Wearables',
    currentPurchasePrice: 418000,
    previousPurchasePrice: 475000,
    sellingPrice: 649000,
    monthlyVolume: 85,
    stockLevel: 42,
    visualType: 'headphones',
    history: generateHistory(458000, 418000, 665000, 649000, 0.11, 1),
    updatedAt: '2026-12-08T14:20:00Z',
  },
  {
    id: 'prod-2',
    name: 'Mexanik Klaviatura 75% Alyuminiy',
    sku: 'PW-CMP-208',
    category: 'Computing & Peripherals',
    currentPurchasePrice: 540000,
    previousPurchasePrice: 585000,
    sellingPrice: 820000,
    monthlyVolume: 50,
    stockLevel: 26,
    visualType: 'keyboard',
    history: generateHistory(578000, 540000, 845000, 820000, 0.08, 2),
    updatedAt: '2026-12-08T13:45:00Z',
  },
  {
    id: 'prod-3',
    name: 'GaN 100W 4-Portli USB-C Zaryadlovchi',
    sku: 'PW-PWR-112',
    category: 'Power & Charging',
    currentPurchasePrice: 265000,
    previousPurchasePrice: 288000,
    sellingPrice: 435000,
    monthlyVolume: 140,
    stockLevel: 94,
    visualType: 'power',
    history: generateHistory(292000, 265000, 449000, 435000, 0.09, 3),
    updatedAt: '2026-12-08T12:10:00Z',
  },
  {
    id: 'prod-4',
    name: 'Aqlli HEPA Havo Tozalagich S2',
    sku: 'PW-SMH-509',
    category: 'Smart Home',
    currentPurchasePrice: 1290000,
    previousPurchasePrice: 1215000,
    sellingPrice: 1850000,
    monthlyVolume: 28,
    stockLevel: 11,
    visualType: 'purifier',
    history: generateHistory(1345000, 1290000, 1890000, 1850000, -0.05, 4),
    updatedAt: '2026-12-08T11:30:00Z',
  },
  {
    id: 'prod-5',
    name: 'Portativ NVMe SSD 1TB USB 3.2',
    sku: 'PW-CMP-319',
    category: 'Computing & Peripherals',
    currentPurchasePrice: 785000,
    previousPurchasePrice: 830000,
    sellingPrice: 1120000,
    monthlyVolume: 64,
    stockLevel: 38,
    visualType: 'ssd',
    history: generateHistory(825000, 785000, 1145000, 1120000, 0.06, 5),
    updatedAt: '2026-12-08T10:15:00Z',
  },
  {
    id: 'prod-6',
    name: 'Ergonomik Monitor Kronshteyni',
    sku: 'PW-OFF-604',
    category: 'Office Equipment',
    currentPurchasePrice: 310000,
    previousPurchasePrice: 325000,
    sellingPrice: 515000,
    monthlyVolume: 72,
    stockLevel: 54,
    visualType: 'monitor',
    history: generateHistory(338000, 310000, 535000, 515000, 0.04, 6),
    updatedAt: '2026-12-08T09:50:00Z',
  },
  {
    id: 'prod-7',
    name: 'Simsiz Aniq Sichqoncha Pro',
    sku: 'PW-CMP-144',
    category: 'Computing & Peripherals',
    currentPurchasePrice: 365000,
    previousPurchasePrice: 355000,
    sellingPrice: 589000,
    monthlyVolume: 96,
    stockLevel: 63,
    visualType: 'mouse',
    history: generateHistory(385000, 365000, 579000, 589000, -0.03, 7),
    updatedAt: '2026-12-08T08:40:00Z',
  },
  {
    id: 'prod-8',
    name: 'Arxitektor LED Stol Chirog‘i CRI 97',
    sku: 'PW-OFF-722',
    category: 'Office Equipment',
    currentPurchasePrice: 245000,
    previousPurchasePrice: 274000,
    sellingPrice: 429000,
    monthlyVolume: 110,
    stockLevel: 70,
    visualType: 'lamp',
    history: generateHistory(272000, 245000, 445000, 429000, 0.1, 8),
    updatedAt: '2026-12-08T08:05:00Z',
  },
  {
    id: 'prod-9',
    name: 'Termo Etiketka Printeri 4x6',
    sku: 'PW-OFF-881',
    category: 'Office Equipment',
    currentPurchasePrice: 690000,
    previousPurchasePrice: 735000,
    sellingPrice: 1090000,
    monthlyVolume: 44,
    stockLevel: 19,
    visualType: 'printer',
    history: generateHistory(740000, 690000, 1130000, 1090000, 0.07, 9),
    updatedAt: '2026-12-07T18:20:00Z',
  },
];

export const INITIAL_OFFERS: SupplierOffer[] = [
  { id: 'off-1', productId: 'prod-1', supplierId: 'sup-1', unitPrice: 418000, previousUnitPrice: 475000, deliveryCost: 90000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T14:20:00Z', source: 'CSV Price List' },
  { id: 'off-2', productId: 'prod-1', supplierId: 'sup-2', unitPrice: 442000, previousUnitPrice: 455000, deliveryCost: 85000, minOrderQty: 5, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T11:00:00Z', source: 'Manual Entry' },
  { id: 'off-3', productId: 'prod-1', supplierId: 'sup-3', unitPrice: 431000, previousUnitPrice: 448000, deliveryCost: 140000, minOrderQty: 15, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-08T09:30:00Z', source: 'CSV Price List' },
  { id: 'off-4', productId: 'prod-1', supplierId: 'sup-4', unitPrice: 458000, previousUnitPrice: 452000, deliveryCost: 120000, minOrderQty: 20, inStock: true, leadTimeDays: 3, updatedAt: '2026-12-07T17:15:00Z', source: 'API Feed (Demo)' },

  { id: 'off-5', productId: 'prod-2', supplierId: 'sup-3', unitPrice: 540000, previousUnitPrice: 585000, deliveryCost: 110000, minOrderQty: 10, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-08T13:45:00Z', source: 'CSV Price List' },
  { id: 'off-6', productId: 'prod-2', supplierId: 'sup-1', unitPrice: 565000, previousUnitPrice: 575000, deliveryCost: 80000, minOrderQty: 8, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T10:12:00Z', source: 'Manual Entry' },
  { id: 'off-7', productId: 'prod-2', supplierId: 'sup-6', unitPrice: 558000, previousUnitPrice: 569000, deliveryCost: 95000, minOrderQty: 12, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T16:40:00Z', source: 'CSV Price List' },

  { id: 'off-8', productId: 'prod-3', supplierId: 'sup-2', unitPrice: 265000, previousUnitPrice: 288000, deliveryCost: 65000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T12:10:00Z', source: 'CSV Price List' },
  { id: 'off-9', productId: 'prod-3', supplierId: 'sup-1', unitPrice: 278000, previousUnitPrice: 282000, deliveryCost: 75000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T08:50:00Z', source: 'Manual Entry' },
  { id: 'off-10', productId: 'prod-3', supplierId: 'sup-5', unitPrice: 272000, previousUnitPrice: 290000, deliveryCost: 150000, minOrderQty: 15, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T19:00:00Z', source: 'Manual Entry' },
  { id: 'off-11', productId: 'prod-3', supplierId: 'sup-4', unitPrice: 289000, previousUnitPrice: 285000, deliveryCost: 90000, minOrderQty: 20, inStock: false, leadTimeDays: 4, updatedAt: '2026-12-06T14:00:00Z', source: 'API Feed (Demo)' },

  { id: 'off-12', productId: 'prod-4', supplierId: 'sup-6', unitPrice: 1290000, previousUnitPrice: 1215000, deliveryCost: 160000, minOrderQty: 5, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-08T11:30:00Z', source: 'Manual Entry' },
  { id: 'off-13', productId: 'prod-4', supplierId: 'sup-3', unitPrice: 1325000, previousUnitPrice: 1290000, deliveryCost: 180000, minOrderQty: 8, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-08T09:10:00Z', source: 'CSV Price List' },
  { id: 'off-14', productId: 'prod-4', supplierId: 'sup-4', unitPrice: 1360000, previousUnitPrice: 1340000, deliveryCost: 130000, minOrderQty: 10, inStock: true, leadTimeDays: 3, updatedAt: '2026-12-07T15:30:00Z', source: 'API Feed (Demo)' },

  { id: 'off-15', productId: 'prod-5', supplierId: 'sup-1', unitPrice: 785000, previousUnitPrice: 830000, deliveryCost: 70000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T10:15:00Z', source: 'CSV Price List' },
  { id: 'off-16', productId: 'prod-5', supplierId: 'sup-2', unitPrice: 810000, previousUnitPrice: 825000, deliveryCost: 85000, minOrderQty: 5, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T09:20:00Z', source: 'Manual Entry' },
  { id: 'off-17', productId: 'prod-5', supplierId: 'sup-3', unitPrice: 798000, previousUnitPrice: 815000, deliveryCost: 120000, minOrderQty: 15, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T17:45:00Z', source: 'CSV Price List' },

  { id: 'off-18', productId: 'prod-6', supplierId: 'sup-5', unitPrice: 310000, previousUnitPrice: 325000, deliveryCost: 115000, minOrderQty: 8, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-08T09:50:00Z', source: 'Manual Entry' },
  { id: 'off-19', productId: 'prod-6', supplierId: 'sup-1', unitPrice: 324000, previousUnitPrice: 330000, deliveryCost: 80000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T08:15:00Z', source: 'CSV Price List' },
  { id: 'off-20', productId: 'prod-6', supplierId: 'sup-4', unitPrice: 338000, previousUnitPrice: 342000, deliveryCost: 95000, minOrderQty: 15, inStock: true, leadTimeDays: 3, updatedAt: '2026-12-07T12:00:00Z', source: 'API Feed (Demo)' },

  { id: 'off-21', productId: 'prod-7', supplierId: 'sup-2', unitPrice: 365000, previousUnitPrice: 355000, deliveryCost: 75000, minOrderQty: 5, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T08:40:00Z', source: 'Manual Entry' },
  { id: 'off-22', productId: 'prod-7', supplierId: 'sup-6', unitPrice: 379000, previousUnitPrice: 372000, deliveryCost: 85000, minOrderQty: 12, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T18:10:00Z', source: 'CSV Price List' },
  { id: 'off-23', productId: 'prod-7', supplierId: 'sup-3', unitPrice: 372000, previousUnitPrice: 368000, deliveryCost: 125000, minOrderQty: 15, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T14:20:00Z', source: 'CSV Price List' },

  { id: 'off-24', productId: 'prod-8', supplierId: 'sup-1', unitPrice: 245000, previousUnitPrice: 274000, deliveryCost: 85000, minOrderQty: 10, inStock: true, leadTimeDays: 1, updatedAt: '2026-12-08T08:05:00Z', source: 'CSV Price List' },
  { id: 'off-25', productId: 'prod-8', supplierId: 'sup-5', unitPrice: 262000, previousUnitPrice: 270000, deliveryCost: 120000, minOrderQty: 8, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T16:30:00Z', source: 'Manual Entry' },

  { id: 'off-26', productId: 'prod-9', supplierId: 'sup-3', unitPrice: 690000, previousUnitPrice: 735000, deliveryCost: 110000, minOrderQty: 6, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T18:20:00Z', source: 'CSV Price List' },
  { id: 'off-27', productId: 'prod-9', supplierId: 'sup-6', unitPrice: 725000, previousUnitPrice: 740000, deliveryCost: 95000, minOrderQty: 10, inStock: true, leadTimeDays: 2, updatedAt: '2026-12-07T13:10:00Z', source: 'Manual Entry' },
];

export const INITIAL_COMPETITORS: Competitor[] = [
  {
    id: 'comp-1',
    name: 'TechnoMart Savdo',
    website: 'technomart.uz',
    channel: "Onlayn do'kon va filiallar",
    sourceType: 'CSV Import',
    region: "O'zbekiston bo'ylab",
    notes: 'Dam olish kunlari audio va aksessuarlarga keskin chegirmalar qiladi.',
    lastUpdated: '2026-12-08T13:15:00Z',
  },
  {
    id: 'comp-2',
    name: 'UzMarket Direct',
    website: 'uzmarket-direct.uz',
    channel: 'Marketpleys vitrinasi',
    sourceType: 'Manual Entry',
    region: 'Toshkent va viloyatlar',
    notes: "Tez sotiladigan USB-C aksessuarlar narxini tez-tez tushirib turadi.",
    lastUpdated: '2026-12-08T12:05:00Z',
  },
  {
    id: 'comp-3',
    name: 'PixelZone Pro',
    website: 'pixelzone.uz',
    channel: "Telegram do'kon va Veb",
    sourceType: 'Manual Entry',
    region: 'Toshkent',
    notes: 'Mexanik klaviatura, sichqoncha va kontent uskunalarga ixtisoslashgan.',
    lastUpdated: '2026-12-08T10:40:00Z',
  },
  {
    id: 'comp-4',
    name: 'MegaStore Electronics',
    website: 'megastore-el.uz',
    channel: "Ko'p filialli chakana savdo",
    sourceType: 'API Ready',
    region: 'Toshkent / Samarqand',
    notes: "Yuqori ustama bilan ishlaydi; ulgurji pasayishlarga sekin javob beradi.",
    lastUpdated: '2026-12-07T19:30:00Z',
  },
];

function makeCompHistory(latest: number, prev: number) {
  const dates = ['2026-11-10', '2026-11-17', '2026-11-24', '2026-12-01', '2026-12-05', '2026-12-08'];
  return dates.map((date, idx) => {
    if (idx === dates.length - 1) return { date, price: latest };
    if (idx === dates.length - 2) return { date, price: prev };
    const ratio = (dates.length - 1 - idx) / dates.length;
    const interpolated = Math.round((prev * (1 + ratio * 0.035)) / 1000) * 1000;
    return { date, price: interpolated };
  });
}

export const INITIAL_COMPETITOR_PRICES: CompetitorPriceEntry[] = [
  { id: 'cp-1', competitorId: 'comp-1', productId: 'prod-1', price: 629000, previousPrice: 679000, recordedAt: '2026-12-08T13:15:00Z', source: 'CSV Import', history: makeCompHistory(629000, 679000) },
  { id: 'cp-2', competitorId: 'comp-2', productId: 'prod-1', price: 665000, previousPrice: 665000, recordedAt: '2026-12-08T12:05:00Z', source: 'Manual Entry', history: makeCompHistory(665000, 665000) },
  { id: 'cp-3', competitorId: 'comp-4', productId: 'prod-1', price: 695000, previousPrice: 689000, recordedAt: '2026-12-07T19:30:00Z', source: 'API Ready', history: makeCompHistory(695000, 689000) },

  { id: 'cp-4', competitorId: 'comp-3', productId: 'prod-2', price: 799000, previousPrice: 849000, recordedAt: '2026-12-08T10:40:00Z', source: 'Manual Entry', history: makeCompHistory(799000, 849000) },
  { id: 'cp-5', competitorId: 'comp-1', productId: 'prod-2', price: 855000, previousPrice: 855000, recordedAt: '2026-12-08T09:15:00Z', source: 'CSV Import', history: makeCompHistory(855000, 855000) },

  { id: 'cp-6', competitorId: 'comp-2', productId: 'prod-3', price: 425000, previousPrice: 449000, recordedAt: '2026-12-08T11:50:00Z', source: 'Manual Entry', history: makeCompHistory(425000, 449000) },
  { id: 'cp-7', competitorId: 'comp-1', productId: 'prod-3', price: 465000, previousPrice: 460000, recordedAt: '2026-12-08T09:00:00Z', source: 'CSV Import', history: makeCompHistory(465000, 460000) },

  { id: 'cp-8', competitorId: 'comp-4', productId: 'prod-4', price: 1920000, previousPrice: 1850000, recordedAt: '2026-12-08T10:00:00Z', source: 'API Ready', history: makeCompHistory(1920000, 1850000) },
  { id: 'cp-9', competitorId: 'comp-1', productId: 'prod-4', price: 1875000, previousPrice: 1860000, recordedAt: '2026-12-07T17:00:00Z', source: 'CSV Import', history: makeCompHistory(1875000, 1860000) },

  { id: 'cp-10', competitorId: 'comp-3', productId: 'prod-5', price: 1149000, previousPrice: 1179000, recordedAt: '2026-12-08T08:45:00Z', source: 'Manual Entry', history: makeCompHistory(1149000, 1179000) },
  { id: 'cp-11', competitorId: 'comp-2', productId: 'prod-7', price: 549000, previousPrice: 589000, recordedAt: '2026-12-08T12:40:00Z', source: 'Manual Entry', history: makeCompHistory(549000, 589000) },
  { id: 'cp-12', competitorId: 'comp-1', productId: 'prod-8', price: 449000, previousPrice: 459000, recordedAt: '2026-12-07T16:15:00Z', source: 'CSV Import', history: makeCompHistory(449000, 459000) },
];

export const INITIAL_ALERTS: AlertNotification[] = [
  {
    id: 'alt-1',
    type: 'price_drop',
    title: 'Bluetooth Quloqchin ANC Pro narxi 12.0% ga pasaydi',
    description:
      "SilkRoad Distribution yangi CSV narxnomasida ulgurji narxni 475,000 UZS dan 418,000 UZS ga tushirdi.",
    productId: 'prod-1',
    supplierId: 'sup-1',
    percentChange: -12.0,
    impactAmount: 1425000,
    timestamp: '18 daqiqa oldin',
    read: false,
    severity: 'high',
  },
  {
    id: 'alt-2',
    type: 'competitor_change',
    title: 'TechnoMart Savdo Bluetooth quloqchin narxini 7.4% ga tushirdi',
    description:
      "Raqobatchi sotuv narxi 679,000 UZS dan 629,000 UZS ga tushdi — sizning narxingizdan 20,000 UZS arzon.",
    productId: 'prod-1',
    competitorId: 'comp-1',
    percentChange: -7.4,
    timestamp: '1 soat oldin',
    read: false,
    severity: 'high',
  },
  {
    id: 'alt-3',
    type: 'savings_opportunity',
    title: 'Keyingi klaviatura xaridida 1,350,000 UZS tejashingiz mumkin',
    description:
      "Apex Electronics Import Mexanik Klaviaturani avvalgi 585,000 UZS o'rniga 540,000 UZS dan taklif qilmoqda (30 donalik partiya).",
    productId: 'prod-2',
    supplierId: 'sup-3',
    impactAmount: 1350000,
    percentChange: -7.7,
    timestamp: '2 soat oldin',
    read: false,
    severity: 'medium',
  },
  {
    id: 'alt-4',
    type: 'price_increase',
    title: 'Nordic Direct Trade Havo Tozalagich S2 narxini 6.2% ga oshirdi',
    description:
      "Mavsumiy talab tufayli ulgurji narx 1,215,000 UZS dan 1,290,000 UZS ga ko'tarildi.",
    productId: 'prod-4',
    supplierId: 'sup-6',
    percentChange: 6.2,
    timestamp: '4 soat oldin',
    read: true,
    severity: 'medium',
  },
  {
    id: 'alt-5',
    type: 'competitor_change',
    title: 'UzMarket Direct Simsiz Sichqoncha narxini 549,000 UZS ga tushirdi',
    description:
      "Raqobatchi narxi 6.8% pasaydi va sizning 589,000 UZS narxingiz bilan 40,000 UZS farq yuzaga keldi.",
    productId: 'prod-7',
    competitorId: 'comp-2',
    percentChange: -6.8,
    timestamp: '5 soat oldin',
    read: false,
    severity: 'medium',
  },
  {
    id: 'alt-6',
    type: 'price_drop',
    title: 'Arxitektor LED Stol Chirog‘i SilkRoad omborida 10.6% arzonlashdi',
    description:
      "Dona narxi 30 kunlik eng past daraja — 245,000 UZS ga tushdi. Zaxira to'ldirish uchun qulay vaqt.",
    productId: 'prod-8',
    supplierId: 'sup-1',
    percentChange: -10.6,
    impactAmount: 870000,
    timestamp: 'Kecha',
    read: true,
    severity: 'low',
  },
];

export const INITIAL_ALERT_RULES: AlertRule[] = [
  {
    id: 'rule-1',
    name: 'Katta ulgurji narx pasayishi (≥ 8%)',
    condition: 'price_drop_percent',
    threshold: 8,
    productId: 'all',
    active: true,
    channels: { inApp: true, email: true, telegram: true },
    createdAt: '2026-11-15',
  },
  {
    id: 'rule-2',
    name: 'Raqobatchi chakana narxni pasaytirsa',
    condition: 'competitor_price_change',
    threshold: 3,
    productId: 'all',
    active: true,
    channels: { inApp: true, email: false, telegram: true },
    createdAt: '2026-11-22',
  },
  {
    id: 'rule-3',
    name: 'Havo tozalagich maksimal narx chegarasi',
    condition: 'price_exceeds_amount',
    threshold: 1300000,
    productId: 'prod-4',
    active: true,
    channels: { inApp: true, email: true, telegram: false },
    createdAt: '2026-11-28',
  },
  {
    id: 'rule-4',
    name: 'Arzonroq yetkazib beruvchi topilganda',
    condition: 'supplier_better_deal',
    threshold: 5,
    productId: 'all',
    active: false,
    channels: { inApp: true, email: false, telegram: false },
    createdAt: '2026-12-01',
  },
];

export const INITIAL_ACTIVITY: ActivityEvent[] = [
  {
    id: 'act-1',
    category: 'supplier',
    title: 'SilkRoad Distribution CSV yangilandi',
    detail: 'Bluetooth Quloqchin ANC Pro 12.0% pasayib, 418,000 UZS bo‘ldi',
    timestamp: '14:20',
    delta: -12.0,
  },
  {
    id: 'act-2',
    category: 'competitor',
    title: 'TechnoMart Savdo narxi qayd etildi',
    detail: 'Bluetooth quloqchin chakana narxini 629,000 UZS ga tushirdi',
    timestamp: '13:15',
    delta: -7.4,
  },
  {
    id: 'act-3',
    category: 'supplier',
    title: 'Apex Electronics Import taklifi yangilandi',
    detail: 'Mexanik Klaviatura 75% narxi 540,000 UZS etib belgilandi',
    timestamp: '13:45',
    delta: -7.7,
  },
  {
    id: 'act-4',
    category: 'import',
    title: 'Ulgurji CSV narxnoma import qilindi',
    detail: '9 ta faol SKU bo‘yicha 27 ta yetkazib beruvchi taklifi tekshirildi',
    timestamp: '12:10',
  },
  {
    id: 'act-5',
    category: 'alert',
    title: 'Tejash imkoniyati aniqlandi',
    detail: 'GaN 100W Zaryadlovchini Toshkent Tech dan olish donasiga 23,000 UZS tejaydi',
    timestamp: '11:42',
    delta: -8.0,
  },
  {
    id: 'act-6',
    category: 'competitor',
    title: 'UzMarket Direct narx yangilanishi',
    detail: 'Simsiz Sichqoncha Pro 589,000 dan 549,000 UZS ga tushirildi',
    timestamp: '10:40',
    delta: -6.8,
  },
];

export const INITIAL_SCENARIOS: ProfitScenario[] = [
  {
    id: 'sc-1',
    label: 'Q4 Quloqchin Xaridi (SilkRoad)',
    productName: 'Bluetooth Quloqchin ANC Pro',
    purchasePrice: 418000,
    deliveryCost: 90000,
    additionalExpenses: 450000,
    sellingPrice: 649000,
    quantity: 50,
    netProfit: 11010000,
    marginPercent: 33.9,
    createdAt: '2026-12-08',
  },
  {
    id: 'sc-2',
    label: 'Zaryadlovchi Aksiya Partiyasi',
    productName: 'GaN 100W 4-Portli USB-C Zaryadlovchi',
    purchasePrice: 265000,
    deliveryCost: 65000,
    additionalExpenses: 600000,
    sellingPrice: 425000,
    quantity: 100,
    netProfit: 15335000,
    marginPercent: 36.1,
    createdAt: '2026-12-07',
  },
];

export const INITIAL_INTEGRATION_CONFIG: IntegrationConfig = {
  supabaseUrl: '',
  supabaseAnonKeyConfigured: false,
  aiProvider: 'demo-local',
  aiEndpointConfigured: false,
  telegramWebhookUrl: '',
  autoSyncMode: 'manual-csv',
};

export type Market = "UK" | "US";
export type UnitKind = "single" | "set" | "assortment" | "bundle";
type PriceTier = "Budget" | "Mid-Range" | "Splurge";

type AppliedPartner =
  | "LoveCrafts"
  | "The Knitting Network"
  | "WoolBox"
  | "Knit Picks"
  | "Lakeland";

type Retailer = "Amazon UK" | "Amazon US" | AppliedPartner;

// Approved Amazon Associates tracking IDs by marketplace.
const amazonTags: Partial<Record<Market, string>> = {
  UK: "frazzledltd-21",
  US: "frazzledltd-20",
};

const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

export type Destination = {
  retailer: Retailer;
  href: string;
  paid: boolean;
  market?: Market;
};

type BundleItem = {
  id: string;
  role: string;
  name: string;
  priceRange: string;
  link: Destination;
};

type KitBundle = {
  id: string;
  unitKind: "bundle";
  title: string;
  subtitle: string;
  totalEstimate: string;
  items: BundleItem[];
};

type QuickChoice = {
  condition: string;
  recommendation: string;
};

type KitPick = {
  id: string;
  tier: PriceTier;
  unitKind: UnitKind;
  name: string;
  brand: string;
  spec: string;
  priceRange: string;
  whyGetIt: string;
  whySkipIt: string;
  links: Destination[];
};

type KitCategory = {
  id: string;
  unitKind: UnitKind;
  title: string;
  summary: string;
  toolLink?: { text: string; href: string; cta: string };
  pickThisIf: QuickChoice[];
  picks: KitPick[];
};

type RegionalCatalog = {
  currencyLabel: string;
  unitNote: string;
  bundlesHeading: string;
  bundlesIntro: string;
  bundles: KitBundle[];
  categories: KitCategory[];
};

export type Kit = {
  app: "roast-conductor" | "loop-year";
  path: "/roast-conductor/kit" | "/loop-year/supplies";
  pillClass: "rc-pill" | "ly-pill";
  eyebrow: string;
  title: string;
  navLabel: string;
  calloutHeading: string;
  calloutSummary: string;
  calloutCta: string;
  description: string;
  intro: string;
  regions: Record<Market, RegionalCatalog>;
};

export function amazonProduct(
  market: Market,
  asin: string,
  tags: Partial<Record<Market, string>> = amazonTags,
): Destination {
  if (!ASIN_PATTERN.test(asin)) {
    throw new Error(`Invalid Amazon ASIN "${asin}" for ${market}`);
  }
  const host = market === "UK" ? "https://www.amazon.co.uk" : "https://www.amazon.com";
  const url = new URL(`/dp/${asin}`, host);
  const tag = tags[market];
  if (tag) url.searchParams.set("tag", tag);
  return {
    retailer: market === "UK" ? "Amazon UK" : "Amazon US",
    href: url.href,
    paid: !!tag,
    market,
  };
}

function partnerShop(retailer: AppliedPartner, href: string): Destination {
  return { retailer, href, paid: false };
}

function pick(
  id: string,
  tier: PriceTier,
  unitKind: UnitKind,
  name: string,
  brand: string,
  spec: string,
  priceRange: string,
  whyGetIt: string,
  whySkipIt: string,
  links: Destination[],
): KitPick {
  return { id, tier, unitKind, name, brand, spec, priceRange, whyGetIt, whySkipIt, links };
}

const ukRoast: RegionalCatalog = {
  currencyLabel: "UK (£)",
  unitNote: "Metric sizes (cm, 1L, °C) and UK-stocked cookware.",
  bundlesHeading: "Complete roast kit bundles",
  bundlesIntro:
    "Skip comparing every shelf and grab a matched UK checklist. Every item below links directly to its verified UK product page.",
  bundles: [
    {
      id: "uk-essential-roast-bundle",
      unitKind: "bundle",
      title: "Essential Sunday upgrade bundle",
      subtitle: "Three sub-£60 fixes for overcooked joints, inaccurate oven dials and oily pan gravy.",
      totalEstimate: "~£47-£58 total",
      items: [
        {
          id: "bundle-uk-thermomaven",
          role: "Instant-read probe",
          name: "ThermoMaven F1 Turbo 0.5s Waterproof Thermometer",
          priceRange: "£18-£22",
          link: amazonProduct("UK", "B0D8BFR6M4"),
        },
        {
          id: "bundle-uk-taylor-oven",
          role: "Oven cavity check",
          name: "Taylor Classic Large-Dial Oven Thermometer",
          priceRange: "£7-£10",
          link: amazonProduct("UK", "B0000DJUYR"),
        },
        {
          id: "bundle-uk-oxo-fat-sep",
          role: "Clean pan gravy",
          name: "OXO Good Grips Good Gravy 1L Fat Separator",
          priceRange: "£22-£26",
          link: amazonProduct("UK", "B076FDLYSV"),
        },
      ],
    },
    {
      id: "uk-all-out-roast-bundle",
      unitKind: "bundle",
      title: "All-out Sunday roast bundle",
      subtitle: "Buy-once UK cookware for big rib roasts, Christmas turkey and clean table carving.",
      totalEstimate: "~£308-£340 total",
      items: [
        {
          id: "bundle-uk-thermapen-one",
          role: "1-second probe",
          name: "ETI Thermapen ONE Digital Meat Thermometer",
          priceRange: "~£78",
          link: amazonProduct("UK", "B0GK9J87NM"),
        },
        {
          id: "bundle-uk-meater-plus",
          role: "Leave-in wireless probe",
          name: "MEATER Plus 50m Wireless Smart Probe",
          priceRange: "£90-£102",
          link: amazonProduct("UK", "B07H8WTFHW"),
        },
        {
          id: "bundle-uk-cuisinart-roaster",
          role: "Roasting pan & rack",
          name: "Cuisinart Chef's Classic 16-Inch Stainless Roaster with Rack",
          priceRange: "£70-£80",
          link: amazonProduct("UK", "B003YLJZ6M"),
        },
        {
          id: "bundle-uk-zwilling-carving",
          role: "Carving knife",
          name: "ZWILLING FOUR STAR 20cm Forged Carving Knife",
          priceRange: "£70-£80",
          link: amazonProduct("UK", "B00008S0SZ"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "instant-read-thermometers",
      unitKind: "single",
      title: "Instant-read thermometers",
      summary:
        "Probe the centre of the joint in seconds instead of guessing by minutes per kilogram.",
      toolLink: {
        text: "Need a backwards roast schedule before you preheat?",
        href: "/roast-conductor/calculator",
        cta: "Open timing calculator",
      },
      pickThisIf: [
        { condition: "You want a fast, waterproof starter probe around £20", recommendation: "ThermoMaven F1 Turbo" },
        { condition: "You want British Worthing-made build quality without flagship pricing", recommendation: "ETI Thermapen Classic" },
        { condition: "You cook roasts every week and want 1-second backlit readings for years", recommendation: "ETI Thermapen ONE" },
      ],
      picks: [
        pick(
          "uk-thermomaven-f1",
          "Budget",
          "single",
          "ThermoMaven F1 Turbo 0.5s Waterproof Thermometer",
          "ThermoMaven",
          "0.5s thermocouple · IP67 · °C / °F · backlit",
          "£18-£22",
          "Sub-second digital readout with an auto-rotating backlit display, motion wake and magnetic back so it lives on the fridge beside your cooker.",
          "Lighter plastic shell and hinge feel less heirloom-grade than an ETI Thermapen after years of hot oven steam.",
          [amazonProduct("UK", "B0D8BFR6M4")],
        ),
        pick(
          "uk-eti-thermapen-classic",
          "Mid-Range",
          "single",
          "ETI Thermapen Classic 3-Second Thermometer",
          "ETI Thermapen",
          "3s reading · ±0.4°C · made in Worthing, UK",
          "£50-£56",
          "Built in West Sussex with a slim thermocouple needle, calibration certificate and decade-plus reliability for significantly less than the ONE.",
          "Lacks a backlight and auto-rotating display, so checking a joint in a dim winter oven requires an extra tilt.",
          [amazonProduct("UK", "B0GK9M84R3")],
        ),
        pick(
          "uk-eti-thermapen-one",
          "Splurge",
          "single",
          "ETI Thermapen ONE Digital Meat Thermometer",
          "ETI Thermapen",
          "1s reading · ±0.3°C · IP67 · 360° backlit",
          "~£78",
          "True 1-second readout with a 360-degree rotating backlit screen, motion wake and single AAA battery. The UK kitchen benchmark for beef, lamb and poultry.",
          "More probe than you need if you only roast meat twice a year; the ThermoMaven handles occasional Sunday birds for a quarter of the cost.",
          [amazonProduct("UK", "B0GK9J87NM")],
        ),
      ],
    },
    {
      id: "leave-in-probes",
      unitKind: "single",
      title: "Leave-in & wireless oven probes",
      summary:
        "Leave one sensor inside the beef or turkey with the oven door closed, alarming the moment you reach pull temperature.",
      pickThisIf: [
        { condition: "You want an inexpensive wired counter unit with zero phone apps", recommendation: "ThermoPro TP17 Dual Probe" },
        { condition: "You want British Thermapen reliability with a loud, simple pull-temp alarm", recommendation: "Thermapen DOT" },
        { condition: "You want completely cable-free tracking from the sofa", recommendation: "MEATER Plus" },
      ],
      picks: [
        pick(
          "uk-thermopro-tp17",
          "Budget",
          "single",
          "ThermoPro TP17 Dual-Probe Digital Thermometer",
          "ThermoPro",
          "2 braided probes · backlit counter LCD · °C / °F",
          "£15-£20",
          "Watches core meat heat and oven shelf temperature side by side on a magnetic countertop display with no Bluetooth pairing or app updates.",
          "Braided wires drape across the oven door gasket, and the audible beep only reaches nearby rooms.",
          [amazonProduct("UK", "B074XND445")],
        ),
        pick(
          "uk-thermapen-dot",
          "Mid-Range",
          "single",
          "Thermapen DOT Digital Oven Alarm Thermometer",
          "ETI Thermapen",
          "Pro-series braided probe · loud alarm · large LCD",
          "~£39",
          "Set your target Celsius pull temperature with two buttons and forget it: ETI's commercial probe handles 300°C ovens and rings loud enough to hear over extractor fans.",
          "Single-channel display monitors the meat only, with no ambient oven probe or smartphone notifications.",
          [amazonProduct("UK", "B01MQO84T5")],
        ),
        pick(
          "uk-meater-plus",
          "Splurge",
          "single",
          "MEATER Plus 50m Wireless Smart Probe",
          "MEATER",
          "Wire-free · internal + ambient sensors · 50m range",
          "£90-£102",
          "Zero wires to catch when basting or resting, logs both joint core and ambient cavity heat, and estimates carryover resting time automatically.",
          "Place the bamboo charger block beside the cooker so thick oven doors do not weaken Bluetooth, and note the thicker shaft favours larger joints.",
          [amazonProduct("UK", "B07H8WTFHW")],
        ),
      ],
    },
    {
      id: "oven-thermometers",
      unitKind: "single",
      title: "Oven thermometers (fixing lying dials)",
      summary:
        "Domestic UK ovens routinely drift 10°C to 25°C from the dial. Hang one gauge on the middle shelf so Yorkshire puddings rise and beef hits pink.",
      pickThisIf: [
        { condition: "You want a wide 7.5cm dial that stays legible through the oven window", recommendation: "Taylor Classic Large-Dial" },
        { condition: "You want a compact stainless UK staple with crisp °C zones", recommendation: "Salter 50-300°C Oven Dial" },
        { condition: "You want heavy commercial stainless built to live permanently at 300°C", recommendation: "Rubbermaid Commercial Stainless" },
      ],
      picks: [
        pick(
          "uk-taylor-oven-thermometer",
          "Budget",
          "single",
          "Taylor Classic Large-Dial Oven Thermometer",
          "Taylor",
          "7.5cm face · 50°C-300°C · hang or stand",
          "£7-£10",
          "Oversized dial and bright pointer let you verify true fan-oven heat through the glass door without dumping hot air before Yorkshires go in.",
          "Front glass picks up roasting mist over time and needs a quick soapy wipe every few Sundays.",
          [amazonProduct("UK", "B0000DJUYR")],
        ),
        pick(
          "uk-salter-oven-thermometer",
          "Mid-Range",
          "single",
          "Salter Stainless Oven Thermometer (50-300°C)",
          "Salter",
          "50°C-300°C · compact stainless frame · shelf hook",
          "£10-£13",
          "Neat, low-profile UK gauge with clear Celsius graduations that clips securely onto tight wire shelves without blocking roasting tins.",
          "Smaller face than Taylor's 7.5cm dial, so position it near the front rail of the middle shelf.",
          [amazonProduct("UK", "B01685ZUS2")],
        ),
        pick(
          "uk-rubbermaid-oven-thermometer",
          "Splurge",
          "single",
          "Rubbermaid Commercial Stainless Oven Thermometer",
          "Rubbermaid Commercial",
          "NSF certified · 20°C-300°C · heavy stainless",
          "£26-£31",
          "Restaurant-grade stainless casing with a sealed non-fogging lens that survives years of high-heat roasting without rusting or drifting.",
          "Costs three times a basic dial for similar bimetallic coil precision; mainly worth it for commercial durability.",
          [amazonProduct("UK", "B005KDEIZ0")],
        ),
      ],
    },
    {
      id: "roasting-pan-sets",
      unitKind: "set",
      title: "Roasting pans with racks",
      summary:
        "Every pick here is a matched stainless steel roasting pan and removable rack set. Always measure your UK oven width including handles first.",
      pickThisIf: [
        { condition: "You want a compact stainless pan and rack that fits 60cm UK ovens easily", recommendation: "MasterClass 37 x 28cm Tin & Rack" },
        { condition: "You want a classic family-sized British stainless roaster under £30", recommendation: "Judge 42 x 30cm Roaster & Rack" },
        { condition: "You want deep holiday capacity and riveted upright handles for big turkeys", recommendation: "Cuisinart 16-Inch Stainless Roaster" },
      ],
      picks: [
        pick(
          "uk-masterclass-stainless-roaster",
          "Budget",
          "set",
          "MasterClass Stainless Steel Roasting Tin with Rack (37 x 28cm)",
          "MasterClass",
          "37 x 28cm · stainless steel + removable wire rack",
          "£18-£23",
          "Compact enough for standard UK built-in ovens while still lifting chickens, pork shoulders and lamb legs clear of rendered fat for crisp skin.",
          "Too narrow for an 8kg Christmas turkey; step up to the Judge or Cuisinart if you regularly cook for ten.",
          [amazonProduct("UK", "B000YJ9FVW")],
        ),
        pick(
          "uk-judge-stainless-roaster",
          "Mid-Range",
          "set",
          "Judge Large Stainless Steel Roasting Pan with Rack (42 x 30cm)",
          "Judge",
          "42 x 30 x 6.5cm · 18/10 stainless + rack",
          "£23-£28",
          "Generous Bristol-designed stainless roaster with high sides for vegetables beneath the rack and a clean mirror finish that goes straight in the dishwasher.",
          "Measure your inner oven width first: 42cm plus upright handles is snug in narrower 60cm UK ovens.",
          [amazonProduct("UK", "B001C80UJU")],
        ),
        pick(
          "uk-cuisinart-16in-roaster",
          "Splurge",
          "set",
          "Cuisinart Chef's Classic 16-Inch Stainless Roaster with Rack",
          "Cuisinart",
          "40.5 x 30.5cm · heavy stainless + solid V-rack",
          "£70-£80",
          "Deep walls prevent oven splatter, riveted stainless handles feel rock solid in thick oven gloves, and the heavy floor deglazes cleanly on the hob for pan gravy.",
          "Substantial footprint takes up a whole cupboard shelf and feels oversized for a weekday two-person roast chicken.",
          [amazonProduct("UK", "B003YLJZ6M")],
        ),
      ],
    },
    {
      id: "potato-roasting-trays",
      unitKind: "single",
      title: "Crispy roast potato trays",
      summary:
        "Shattering-crisp roasties need a single heavy flat tray that stays dead flat in screaming-hot goose fat or olive oil without trapping steam.",
      pickThisIf: [
        { condition: "You want an affordable UK-made tray sized for a full family batch of roasties", recommendation: "Lakeland 41 x 32cm Oven Tray" },
        { condition: "You want 1mm carbon steel that never twists at 220°C", recommendation: "MasterClass 39 x 27cm Baking Tray" },
        { condition: "You want buy-once heavy carbon steel with a lifetime warranty", recommendation: "Le Creuset 38cm Baking Sheet" },
      ],
      picks: [
        pick(
          "uk-lakeland-oven-tray",
          "Budget",
          "single",
          "Lakeland Non-Stick Oven Tray (41 x 32cm)",
          "Lakeland",
          "41 x 32cm · UK-made · oven safe to 230°C",
          "£8.99-£11",
          "Generous surface lets parboiled potatoes sit in a single uncrowded layer so edges crisp instead of steaming, backed by Lakeland's 3-year guarantee.",
          "Lighter gauge than Le Creuset and MasterClass; avoid metal fish slices that score the non-stick coating.",
          [partnerShop("Lakeland", "https://www.lakeland.co.uk/products/lakeland-oven-tray-41-x-32cm")],
        ),
        pick(
          "uk-masterclass-baking-tray",
          "Mid-Range",
          "single",
          "MasterClass Heavy-Duty Carbon Steel Baking Tray (39 x 27cm)",
          "MasterClass",
          "39 x 27 x 2cm · 1mm carbon steel · PFAS-free",
          "£14-£18",
          "Heavy 1mm carbon steel absorbs fierce oven heat for golden potato undersides, while the low 2cm lip vents moisture fast for crisp parsnips.",
          "Keep oven heat at or below 220°C and stick to silicone or nylon turners to preserve the PFAS-free finish.",
          [amazonProduct("UK", "B0001IX3KU")],
        ),
        pick(
          "uk-le-creuset-baking-sheet",
          "Splurge",
          "single",
          "Le Creuset Non-Stick Carbon Steel Baking Sheet (38cm)",
          "Le Creuset",
          "38cm · heavy-gauge carbon steel · silicone rim grips",
          "£31-£37",
          "Thick, warp-proof steel with heat-resistant silicone rim pads for safe grip with oven gloves and effortless release even after sticky honey-glazed carrots.",
          "More than twice the price of MasterClass for a single sheet; best for cooks who bake and roast several nights a week.",
          [amazonProduct("UK", "B0144RPKFY")],
        ),
      ],
    },
    {
      id: "carving-knives",
      unitKind: "single",
      title: "Carving & slicing knives",
      summary:
        "A long, slender blade glides through resting beef, lamb or turkey breast in a single draw without tearing the meat.",
      pickThisIf: [
        { condition: "You want razor-sharp Swiss steel under £25 that handles any Sunday joint", recommendation: "Victorinox Swiss Classic 19cm" },
        { condition: "You want forged German balance with seamless hygiene bolster", recommendation: "ZWILLING FOUR STAR 20cm" },
        { condition: "You want classic triple-rivet full-tang Solingen heft for life", recommendation: "Wüsthof Classic 20cm" },
      ],
      picks: [
        pick(
          "uk-victorinox-swiss-classic-19",
          "Budget",
          "single",
          "Victorinox Swiss Classic 19cm Carving Knife",
          "Victorinox",
          "19cm stamped Swiss stainless · non-slip handle",
          "£19-£24",
          "Arrives scary-sharp from Switzerland, weighs next to nothing in the hand and slices neatly through roast chicken and pork loin for a fraction of forged knife pricing.",
          "Stamped blade feels light rather than heirloom-weighted, and the softer steel benefits from two passes on a honing rod before carving.",
          [amazonProduct("UK", "B0FGDQNCXD")],
        ),
        pick(
          "uk-zwilling-four-star-20",
          "Mid-Range",
          "single",
          "ZWILLING FOUR STAR 20cm Forged Carving Knife",
          "ZWILLING",
          "20cm ice-hardened FRIODUR steel · made in Germany",
          "£70-£80",
          "Forged in Solingen with a seamless polypropylene handle and full bolster that balances right at the pinch grip for steady, thin slices of sirloin.",
          "Modern moulded handle looks more clinical than traditional riveted knives if you carve directly at the dining table.",
          [amazonProduct("UK", "B00008S0SZ")],
        ),
        pick(
          "uk-wusthof-classic-20cm",
          "Splurge",
          "single",
          "Wüsthof Classic 20cm Forged Carving Knife",
          "Wüsthof",
          "20cm forged Solingen steel · full-tang triple rivet",
          "£94-£105",
          "Reassuring full-tang weight, laser-tested edge retention and timeless black riveted looks built to carve Sunday roasts for decades.",
          "Four times the cost of the Victorinox for weight and finish rather than dramatically sharper day-one cuts.",
          [amazonProduct("UK", "B085V68J39")],
        ),
      ],
    },
    {
      id: "carving-boards",
      unitKind: "single",
      title: "Juice-groove carving boards",
      summary:
        "A dedicated deep-channel board catches resting meat juices for the gravy jug instead of flooding your worktop.",
      pickThisIf: [
        { condition: "You want a sub-£16 bamboo board with a gripped meat rest for Sunday chicken", recommendation: "Salter 40 x 30cm Bamboo Board" },
        { condition: "You want thick end-grain acacia that protects sharp knife edges", recommendation: "Tala 42cm End-Grain Acacia Board" },
        { condition: "You want naturally oil-rich teak end grain big enough for Christmas turkey", recommendation: "Erreke 44cm End-Grain Teak Board" },
      ],
      picks: [
        pick(
          "uk-salter-bamboo-board",
          "Budget",
          "single",
          "Salter Bamboo Carving Board with Meat Rest (40 x 30cm)",
          "Salter",
          "40 x 30cm · perimeter juice channel · textured rest",
          "£12-£16",
          "Deep outer channel collects every drop of resting jus while the central raised texture keeps slippery roast beef steady while you slice.",
          "Harder bamboo dulls fine German knife edges faster than true end-grain hardwood and must be hand-washed only.",
          [amazonProduct("UK", "B07J2LL4QP")],
        ),
        pick(
          "uk-tala-end-grain-acacia",
          "Mid-Range",
          "single",
          "Tala End-Grain Acacia Carving Board with Juice Groove (42cm)",
          "Tala",
          "42cm · end-grain acacia · deep juice groove",
          "£30-£36",
          "End-grain wood fibres part gently under a sharp carving blade instead of blunting it, and the warm acacia finish doubles neatly as a table platter.",
          "Needs occasional food-safe mineral oil to stop the timber drying out over dry winter months.",
          [amazonProduct("UK", "B0DPJ2NSGM")],
        ),
        pick(
          "uk-erreke-teak-board",
          "Splurge",
          "single",
          "Erreke Natural Teak End-Grain Carving Board (44 x 29.5cm)",
          "Erreke",
          "44 x 29.5 x 3.2cm · thick end-grain teak",
          "£40-£47",
          "Dense 3.2cm natural teak resists warping and staining thanks to high natural wood oils, staying rock-steady when carving heavy bone-in joints.",
          "Heavy to wash in compact kitchen sinks and requires hand-washing and upright drying after every roast.",
          [amazonProduct("UK", "B09R25SFGF")],
        ),
      ],
    },
    {
      id: "gravy-fat-separators",
      unitKind: "single",
      title: "Gravy fat separators",
      summary:
        "Pour roasting tin drippings straight through a strainer lid, wait 30 seconds for fat to rise, and pour pure savoury stock into your gravy pan.",
      pickThisIf: [
        { condition: "You want a no-frills 1L spout separator around £10", recommendation: "Ibili Easycook 1L Separator" },
        { condition: "You want bottom-release trigger pouring without tipping hot fat", recommendation: "Good Gravy 4-Cup Bottom-Release" },
        { condition: "You want OXO's sturdy 1L strainer, heat-resistant jug and clean stopper", recommendation: "OXO Good Grips 1L Fat Separator" },
      ],
      picks: [
        pick(
          "uk-ibili-fat-separator",
          "Budget",
          "single",
          "Ibili Easycook 1L Gravy Fat Separator Jug",
          "Ibili",
          "1L capacity · low-set pour spout · strainer lid",
          "£9-£13",
          "Simple spout-from-the-bottom jug holds a full litre of turkey or beef drippings with zero moving valve springs to wear out.",
          "Tipping-spout design takes a steadier hand at the very end of the pour so floating fat does not sneak into the jug.",
          [amazonProduct("UK", "B011C1ML02")],
        ),
        pick(
          "uk-good-gravy-bottom-release",
          "Mid-Range",
          "single",
          "Good Gravy 4-Cup Bottom-Release Fat Separator",
          "Good Gravy",
          "1L / 4-cup · thumb-press bottom valve · strainer",
          "£14-£17",
          "Squeeze the handle lever to release lean meat juices straight through the floor valve while leaving oily fat neatly behind on top.",
          "Silicone stopper seal should be popped out and rinsed hot straight after dinner so cooled fat never gums up the spring.",
          [amazonProduct("UK", "B09VC8T45C")],
        ),
        pick(
          "uk-oxo-fat-separator-1l",
          "Splurge",
          "single",
          "OXO Good Grips Good Gravy 1L Fat Separator",
          "OXO",
          "1L capacity · non-slip handle · silicone strainer & valve",
          "£22-£26",
          "Refined OXO grip, crisp metric markings, wide strainer lid that catches garlic cloves and rosemary stalks, and a smooth drip-free bottom release.",
          "Costs more than double a plain spout jug; mainly worthwhile if you make pan gravy every Sunday.",
          [amazonProduct("UK", "B076FDLYSV")],
        ),
      ],
    },
  ],
};

const usRoast: RegionalCatalog = {
  currencyLabel: "US ($)",
  unitNote: "Imperial sizes (in, 4-cup, °F) and US-stocked cookware.",
  bundlesHeading: "Complete roast kit bundles",
  bundlesIntro:
    "Skip comparing every aisle and grab a matched US kit. Every item links directly to its verified US product page.",
  bundles: [
    {
      id: "us-essential-roast-bundle",
      unitKind: "bundle",
      title: "Essential upgrade bundle",
      subtitle: "Three sub-$55 tools that fix dry turkey, off-spec ovens and greasy holiday gravy.",
      totalEstimate: "~$45-$55 total",
      items: [
        {
          id: "bundle-us-thermomaven",
          role: "Instant-read probe",
          name: "ThermoMaven 1-Second Digital Meat Thermometer",
          priceRange: "$17-$20",
          link: amazonProduct("US", "B0DHZTCNR5"),
        },
        {
          id: "bundle-us-taylor-oven",
          role: "Oven cavity check",
          name: "Taylor Classic 3-Inch Large-Dial Oven Thermometer",
          priceRange: "$9-$12",
          link: amazonProduct("US", "B0000DJUYR"),
        },
        {
          id: "bundle-us-oxo-fat-sep",
          role: "Clean pan gravy",
          name: "OXO Good Grips 4-Cup Fat Separator",
          priceRange: "$19-$23",
          link: amazonProduct("US", "B07V1ZSYVF"),
        },
      ],
    },
    {
      id: "us-all-out-roast-bundle",
      unitKind: "bundle",
      title: "All-out holiday roast bundle",
      subtitle: "Heavy-duty US kitchen staples built for standing rib roast and Thanksgiving turkey.",
      totalEstimate: "~$445-$500 total",
      items: [
        {
          id: "bundle-us-oxo-thermocouple",
          role: "Pro instant-read",
          name: "OXO Good Grips Thermocouple Digital Thermometer",
          priceRange: "$89-$99",
          link: amazonProduct("US", "B071Z26XV1"),
        },
        {
          id: "bundle-us-meater-pro",
          role: "Leave-in wireless probe",
          name: "MEATER Pro Wireless Smart Meat Thermometer",
          priceRange: "$95-$105",
          link: amazonProduct("US", "B0CP8BPXKR"),
        },
        {
          id: "bundle-us-all-clad-roaster",
          role: "Roasting pan & rack",
          name: "All-Clad Stainless Steel 13 x 16 in Roaster with Rack",
          priceRange: "$190-$210",
          link: amazonProduct("US", "B0000DI4P6"),
        },
        {
          id: "bundle-us-victorinox-10",
          role: "10-inch carving knife",
          name: "Victorinox Fibrox 10-Inch Carving Knife",
          priceRange: "$72-$84",
          link: amazonProduct("US", "B0050DJB70"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "instant-read-thermometers",
      unitKind: "single",
      title: "Instant-read thermometers",
      summary:
        "Check exact internal °F in seconds instead of trusting minutes-per-pound charts.",
      toolLink: {
        text: "Want a backwards roast schedule before preheating?",
        href: "/roast-conductor/calculator",
        cta: "Open timing calculator",
      },
      pickThisIf: [
        { condition: "You want a fast, accurate starter probe under $20", recommendation: "ThermoMaven 1-Second" },
        { condition: "You want 0.5-second NIST-certified speed with an auto-rotating backlit screen", recommendation: "ThermoMaven 0.5s Pro" },
        { condition: "You want commercial thermocouple build quality and rotating readout from OXO", recommendation: "OXO Thermocouple" },
      ],
      picks: [
        pick(
          "us-thermomaven-1s",
          "Budget",
          "single",
          "ThermoMaven 1-Second Digital Meat Thermometer",
          "ThermoMaven",
          "1s reading · ±0.5°F · waterproof · backlit",
          "$17-$20",
          "Fast, splash-proof folding probe with crisp backlit digits and magnetic storage, delivering instant-read accuracy at an impulse-buy price.",
          "Lighter plastic housing than commercial thermocouples, so treat the folding hinge gently over heavy grilling seasons.",
          [amazonProduct("US", "B0DHZTCNR5")],
        ),
        pick(
          "us-thermomaven-pro",
          "Mid-Range",
          "single",
          "ThermoMaven 0.5-Second Pro Instant-Read Thermometer",
          "ThermoMaven",
          "0.5s thermocouple · ±0.5°F · ambidextrous display",
          "$32-$38",
          "Steps up to a genuine half-second thermocouple tip and 180-degree rotating display so left-handed cooks can check deep oven birds comfortably.",
          "Nearly double the entry model for half a second of speed; mainly pays off when temping multiple steaks or a hot turkey cavity.",
          [amazonProduct("US", "B0DNMTK56N")],
        ),
        pick(
          "us-oxo-thermocouple",
          "Splurge",
          "single",
          "OXO Good Grips Thermocouple Digital Thermometer",
          "OXO",
          "2-3s thermocouple · ±0.9°F · 360° rotating LCD",
          "$89-$99",
          "Heavyweight kitchen-grade body with a super-thin probe tip that leaves tiny pinholes in poultry breasts, wide backlit numbers and a sealed splash-proof casing.",
          "Priced for frequent roasters; if you only cook a turkey once a year, the $34 ThermoMaven Pro gets you almost identical speed.",
          [amazonProduct("US", "B071Z26XV1")],
        ),
      ],
    },
    {
      id: "leave-in-probes",
      unitKind: "single",
      title: "Leave-in & wireless oven probes",
      summary:
        "Leaves a sensor inside your prime rib or turkey while the oven stays shut, sounding an alarm at your exact pull temperature.",
      pickThisIf: [
        { condition: "You want an affordable dual-probe counter unit with zero phone apps", recommendation: "Dual-Probe Digital Oven Alarm" },
        { condition: "You want OXO's clean, dead-simple preset pull alarm with angled display", recommendation: "OXO Chef's Precision Leave-In" },
        { condition: "You want a high-heat wire-free probe rated for searing and roasting", recommendation: "MEATER Pro" },
      ],
      picks: [
        pick(
          "us-dual-probe-leavein",
          "Budget",
          "single",
          "Dual-Probe Digital Leave-In Oven Thermometer with Alarm",
          "Generic Pro",
          "2 braided probes · target alarm · backlit LCD",
          "$20-$26",
          "Tracks both roast core and oven rack heat at the same time on a magnetic countertop monitor with zero Bluetooth dropouts or accounts.",
          "Braided cords run past the oven door seal and the buzzer stays in the kitchen rather than pinging your phone.",
          [amazonProduct("US", "B0HHM2CR4C")],
        ),
        pick(
          "us-oxo-leavein",
          "Mid-Range",
          "single",
          "OXO Good Grips Chef's Precision Digital Leave-In Thermometer",
          "OXO",
          "Stainless braided probe · angled counter display · wrap storage",
          "$48-$56",
          "Thoughtful OXO ergonomics: tilted screen reads cleanly from standing height, custom °F alarms set in seconds, and the cable wraps neatly around the base.",
          "Monitors one probe at a time and stays tethered to the oven by wire with no smartphone app.",
          [amazonProduct("US", "B078HFDML8")],
        ),
        pick(
          "us-meater-pro",
          "Splurge",
          "single",
          "MEATER Pro Wireless Smart Meat Thermometer",
          "MEATER",
          "100% wire-free · 1000°F ambient rating · multi-sensor",
          "$95-$105",
          "Completely cord-free probe survives screaming-hot 500°F reverse-sears and 1000°F flare-ups while five internal sensors find the true coolest centre of the roast.",
          "Keep the charging dock near the oven door for reliable Bluetooth handoff, and remember it needs a quick recharge before big holidays.",
          [amazonProduct("US", "B0CP8BPXKR")],
        ),
      ],
    },
    {
      id: "oven-thermometers",
      unitKind: "single",
      title: "Oven thermometers (fixing lying dials)",
      summary:
        "Home US ovens frequently run 25°F to 50°F off their control panel. Hang one dial on the middle rack so your timing schedule reflects real heat.",
      pickThisIf: [
        { condition: "You want an oversized 3-inch face easy to spot through the oven window", recommendation: "Taylor 3-Inch Large Dial" },
        { condition: "You want an NSF-certified commercial stainless staple under $12", recommendation: "Rubbermaid Commercial Stainless" },
        { condition: "You want bold high-contrast markings and a broad anti-tip rack clip", recommendation: "OXO Chef's Precision" },
      ],
      picks: [
        pick(
          "us-taylor-oven-thermometer",
          "Budget",
          "single",
          "Taylor Classic 3-Inch Large-Dial Oven Thermometer",
          "Taylor",
          "3 in dial · 100°F-600°F · hang or stand",
          "$9-$12",
          "Large 3-inch face with bold red pointer lets you read real middle-rack heat through a closed oven door without dropping cavity temperature.",
          "Takes slightly more vertical clearance than slim commercial dials; hang it near the front corner of the rack.",
          [amazonProduct("US", "B0000DJUYR")],
        ),
        pick(
          "us-rubbermaid-oven-thermometer",
          "Mid-Range",
          "single",
          "Rubbermaid Commercial Stainless Oven Thermometer",
          "Rubbermaid Commercial",
          "100°F-600°F · NSF certified · heavy stainless",
          "$9-$13",
          "Tough restaurant-grade stainless frame that tolerates 550°F pizza steels and broiler preheats without fogging or warping.",
          "Compact face is slightly harder to read from across the kitchen than Taylor's 3-inch version.",
          [amazonProduct("US", "B005KDEIZ0")],
        ),
        pick(
          "us-oxo-oven-thermometer",
          "Splurge",
          "single",
          "OXO Good Grips Chef's Precision Oven Thermometer",
          "OXO",
          "Wide flat clip · bold °F and °C markings",
          "$16-$20",
          "High-contrast dial with a flat, stable mounting hook that resists tipping sideways when you slide heavy turkey roasters past it.",
          "Costs roughly $8 more than Rubbermaid for similar mechanical accuracy.",
          [amazonProduct("US", "B074NJBN1S")],
        ),
      ],
    },
    {
      id: "roasting-pan-sets",
      unitKind: "set",
      title: "Roasting pans with racks",
      summary:
        "Every pick here pairs a sturdy pan with an oven-safe rack so hot air circulates underneath poultry and prime rib.",
      pickThisIf: [
        { condition: "You roast spatchcocked birds and weeknight cuts on an open rack", recommendation: "Nordic Ware Prism Half Sheet + Grid" },
        { condition: "You want a full 16-inch stainless turkey roaster with V-rack around $60", recommendation: "Cuisinart Chef's Classic 16 in" },
        { condition: "You want heirloom heavy-gauge stainless steel built for holiday pan gravy", recommendation: "All-Clad 13 x 16 in Stainless Roaster" },
      ],
      picks: [
        pick(
          "us-nordic-ware-prism-grid",
          "Budget",
          "set",
          "Nordic Ware Prism Half Sheet with Oven-Safe Grid",
          "Nordic Ware",
          "18 x 13 in · US natural aluminum + steel wire grid",
          "$28-$34",
          "Low rim lets dry heat reach every inch of a spatchcocked chicken or standing rib roast for crisp skin, and you will use both pieces all week.",
          "Shallow sides cannot hold deep turkey drippings or bridge stovetop burners for pan gravy; grab a deep roaster for big holiday birds.",
          [amazonProduct("US", "B07BZX17ZM")],
        ),
        pick(
          "us-cuisinart-16in-roaster",
          "Mid-Range",
          "set",
          "Cuisinart Chef's Classic 16-Inch Stainless Roasting Pan with Rack",
          "Cuisinart",
          "16 in · stainless steel + removable V-rack",
          "$55-$65",
          "Roomy 16-inch interior fits a large Thanksgiving turkey, solid riveted handles feel secure in oven mitts, and stainless walls deglaze cleanly.",
          "Lighter-gauge walls than All-Clad mean you should watch stovetop flame closely when reducing gravy so fond does not scorch.",
          [amazonProduct("US", "B003YLJZ6M")],
        ),
        pick(
          "us-all-clad-roaster",
          "Splurge",
          "set",
          "All-Clad Stainless Steel 13 x 16 in Roaster with Rack",
          "All-Clad",
          "13 x 16 in · heavy polished stainless + nonstick V-rack",
          "$190-$210",
          "Thick stainless steel with high splatter-blocking sides and tall upright handles built to haul a 20 lb holiday roast safely from oven to stove.",
          "Expensive for a seasonal pan, heavy when loaded, and tight to wash in smaller single-basin sinks.",
          [amazonProduct("US", "B0000DI4P6")],
        ),
      ],
    },
    {
      id: "potato-roasting-trays",
      unitKind: "single",
      title: "Crispy roast potato trays",
      summary:
        "A single heavy half sheet or tri-ply baking pan conducts fierce heat into parboiled potatoes and root veg without buckling at 450°F.",
      pickThisIf: [
        { condition: "You want the US-made uncoated aluminum staple for maximum browning under $18", recommendation: "Nordic Ware Naturals Half Sheet" },
        { condition: "You want corrugated aluminized steel with effortless nonstick release", recommendation: "USA Pan Half Sheet" },
        { condition: "You want heavy clad stainless steel that goes from 600°F broiler to table", recommendation: "Hestan OvenBond Tri-Ply Pan" },
      ],
      picks: [
        pick(
          "us-nordic-ware-half-sheet",
          "Budget",
          "single",
          "Nordic Ware Naturals Commercial Half Sheet Pan (Single)",
          "Nordic Ware",
          "18 x 13 in · US natural aluminum · reinforced rim",
          "$14-$18",
          "Uncoated commercial aluminum heats fast and browns roasted potatoes, Brussels sprouts and carrots evenly with a steel-encapsulated rim that resists warping.",
          "Hand-wash only because dishwasher detergent oxidizes bare aluminum, and the surface darkens naturally with heavy roasting.",
          [amazonProduct("US", "B0FCZR6B5Z")],
        ),
        pick(
          "us-usa-pan-half-sheet",
          "Mid-Range",
          "single",
          "USA Pan Bakeware Nonstick Half Sheet Pan (Single)",
          "USA Pan",
          "18 x 13 in · aluminized steel · Americoat silicone",
          "$23-$28",
          "Heavy aluminized steel with fluted corrugations that improve airflow under crispy potatoes and let roasted veg slide straight off without sticking.",
          "Avoid metal spatulas and broiler-level 500°F blasts to keep the silicone release coating intact.",
          [amazonProduct("US", "B00282JL7G")],
        ),
        pick(
          "us-hestan-ovenbond-pan",
          "Splurge",
          "single",
          "Hestan Provisions OvenBond 9 x 13 in Tri-Ply Baking Pan",
          "Hestan",
          "9 x 13 in · triple-bonded 18/10 stainless · 600°F safe",
          "$85-$95",
          "Bonded aluminum-core stainless steel shrugs off metal turners, 600°F roasting fat and dishwasher cycles while staying dead flat for life.",
          "Compact 9 x 13 inch footprint holds a smaller batch of potatoes than an 18 x 13 half sheet, at a true splurge price.",
          [amazonProduct("US", "B0BGQCTPSR")],
        ),
      ],
    },
    {
      id: "carving-knives",
      unitKind: "single",
      title: "Carving & slicing knives",
      summary:
        "A dedicated 10-inch slicing blade glides across prime rib or turkey breast in one clean stroke without shredding the grain.",
      pickThisIf: [
        { condition: "You want a tough US-made commercial Granton slicer under $50", recommendation: "Dexter-Russell Sani-Safe 10 in" },
        { condition: "You want Swiss edge retention and a slip-free Fibrox grip", recommendation: "Victorinox Fibrox 10 in Carving Knife" },
        { condition: "You want forged German balance and dining-table presence for life", recommendation: "Wüsthof Classic Ikon 10 in Slicer" },
      ],
      picks: [
        pick(
          "us-dexter-russell-slicer",
          "Budget",
          "single",
          "Dexter-Russell Sani-Safe 10-Inch Duo-Edge Slicer",
          "Dexter-Russell",
          "10 in hollow-ground high-carbon steel · textured white grip",
          "$40-$47",
          "Made in the USA for butcher shops and delis: scalloped Granton hollows stop thin turkey slices sticking and the Sani-Safe grip stays locked even with greasy hands.",
          "Utilitarian white restaurant handle is built for the kitchen counter rather than formal dining-room presentation.",
          [amazonProduct("US", "B004NG98RS")],
        ),
        pick(
          "us-victorinox-fibrox-10",
          "Mid-Range",
          "single",
          "Victorinox Fibrox 10-Inch Carving Knife",
          "Victorinox",
          "10 in (25cm) Swiss stainless · ergonomic Fibrox handle",
          "$72-$84",
          "Lightweight, razor-sharp Swiss steel sails through brisket, ham and holiday poultry with minimal wrist fatigue and holds an edge cleanly with quick honing.",
          "Moulded matte handle looks commercial rather than heirloom, and lacks the scalloped dimples of Granton slicers.",
          [amazonProduct("US", "B0050DJB70")],
        ),
        pick(
          "us-wusthof-ikon-10",
          "Splurge",
          "single",
          "Wüsthof Classic Ikon 10-Inch Super Slicer",
          "Wüsthof",
          "10 in forged Solingen steel · contoured double-bolster handle",
          "$185-$210",
          "Heirloom forged German heft with a contoured triple-rivet grip and scalloped slicing profile that handles crusty prime rib and delicate poultry alike.",
          "More than double the Victorinox for forged luxury and aesthetics rather than dramatically faster slicing.",
          [amazonProduct("US", "B0883VY5KZ")],
        ),
      ],
    },
    {
      id: "carving-boards",
      unitKind: "single",
      title: "Juice-groove carving boards",
      summary:
        "A wide grooved board captures every ounce of resting meat juices for the gravy boat while staying planted under the knife.",
      pickThisIf: [
        { condition: "You want an affordable dishwasher-safe board with meat grips and pour rim", recommendation: "Joseph Joseph Cut&Carve Plus" },
        { condition: "You want a huge lightweight composite board that still goes in the dishwasher", recommendation: "Epicurean 19.5 x 14.5 in Board" },
        { condition: "You want a massive 24 x 18 in teak hardwood block for holiday turkeys", recommendation: "Teakhaus Edge-Grain Carving Board" },
      ],
      picks: [
        pick(
          "us-joseph-joseph-carve",
          "Budget",
          "single",
          "Joseph Joseph Cut&Carve Plus Double-Sided Carving Board",
          "Joseph Joseph",
          "16.1 x 11.4 in · angled juice channel · dishwasher safe",
          "$19-$24",
          "Integrated meat-gripping spikes hold roasts steady on one side, angled edges funnel jus cleanly for gravy, and it drops right into the dishwasher after poultry.",
          "Smaller 16-inch length fits roast chickens and pork tenderloin better than a 20 lb Thanksgiving turkey.",
          [amazonProduct("US", "B0B1DXDZK8")],
        ),
        pick(
          "us-epicurean-all-in-one",
          "Mid-Range",
          "single",
          "Epicurean All-In-One 19.5 x 14.5 in Juice-Groove Board",
          "Epicurean",
          "19.5 x 14.5 in · wood-fibre composite · dishwasher safe",
          "$58-$66",
          "Generous turkey-ready surface with non-slip silicone corners, deep perimeter juice groove and effortless dishwasher cleanup without swelling or cracking.",
          "Harder composite surface shows light knife marks over time and feels thinner than a solid butcher block.",
          [amazonProduct("US", "B07PPJXNZY")],
        ),
        pick(
          "us-teakhaus-carving-board",
          "Splurge",
          "single",
          "Teakhaus Edge-Grain 24 x 18 in Teak Carving Board",
          "Teakhaus",
          "24 x 18 in · FSC sustainably harvested teak · deep groove",
          "$120-$138",
          "America's Test Kitchen perennial favourite: massive holiday-bird footprint, naturally moisture-resistant teak and recessed hand grips for carrying straight to the table.",
          "Requires counter space to store, hand-washing only and occasional mineral-oil conditioning.",
          [amazonProduct("US", "B001CMRQUW")],
        ),
      ],
    },
    {
      id: "gravy-fat-separators",
      unitKind: "single",
      title: "Gravy fat separators",
      summary:
        "Strain out herbs and browned bits, wait 30 seconds for fat to float clear, and pour lean savoury drippings into your gravy pan.",
      pickThisIf: [
        { condition: "You want an affordable classic spout separator with zero valves", recommendation: "Norpro 4-Cup Gravy Separator" },
        { condition: "You want OXO's classic strainer lid, spout shield and non-slip handle", recommendation: "OXO 4-Cup Fat Separator" },
        { condition: "You want mess-free bottom-release trigger pouring with zero tipping", recommendation: "OXO Good Gravy Bottom-Release" },
      ],
      picks: [
        pick(
          "us-norpro-fat-separator",
          "Budget",
          "single",
          "Norpro 4-Cup Gravy Fat Separator",
          "Norpro",
          "4-cup / 1 qt · low-set spout · removable strainer",
          "$15-$19",
          "Simple, durable spout-from-the-bottom jug with clear imperial and metric markings and no mechanical springs or seals to wear out.",
          "Requires tipping carefully near the end of the pour so floating turkey fat does not spill over into the gravy.",
          [amazonProduct("US", "B0000VLXYG")],
        ),
        pick(
          "us-oxo-fat-separator-4cup",
          "Mid-Range",
          "single",
          "OXO Good Grips 4-Cup Fat Separator",
          "OXO",
          "4-cup capacity · strainer lid · silicone spout stopper",
          "$19-$23",
          "Silicone stopper keeps fat out of the spout while drippings settle, high splatter shield protects hands during pours, and the top strainer catches aromatics cleanly.",
          "Still relies on tilting the jug to pour; step up to OXO's bottom-release version if you want push-button draining.",
          [amazonProduct("US", "B07V1ZSYVF")],
        ),
        pick(
          "us-oxo-good-gravy-bottom",
          "Splurge",
          "single",
          "OXO Good Grips Good Gravy 4-Cup Bottom-Release Fat Separator",
          "OXO",
          "4-cup capacity · squeeze-trigger floor valve · strainer lid",
          "$30-$36",
          "Hold it over your saucepan, squeeze the handle trigger and drain pure stock cleanly from the bottom while leaving 100% of the floating grease behind.",
          "Wash the silicone floor valve in hot soapy water right after dinner so chilled fat never stiffens the seal.",
          [amazonProduct("US", "B071F2ZM15")],
        ),
      ],
    },
  ],
};

const ukSupplies: RegionalCatalog = {
  currencyLabel: "UK (£)",
  unitNote: "Metric hook & needle mm sizes, 100g DK balls and UK stockists.",
  bundlesHeading: "Complete temperature blanket starter bundles",
  bundlesIntro:
    "Whether you crochet or knit, grab a matched UK starter checklist. Every link goes straight to its verified UK product page.",
  bundles: [
    {
      id: "uk-crochet-starter-bundle",
      unitKind: "bundle",
      title: "Crochet starter bundle",
      subtitle: "Everything to cast on a 365-row UK DK blanket with comfortable tension from day one.",
      totalEstimate: "~£41-£51 total",
      items: [
        {
          id: "bundle-uk-crochet-yarn",
          role: "10-ball colour pack",
          name: "Paintbox Yarns Simply DK 10-Ball Colour Pack",
          priceRange: "£24-£28",
          link: partnerShop(
            "LoveCrafts",
            "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
          ),
        },
        {
          id: "bundle-uk-crochet-hook",
          role: "4.0mm DK hook",
          name: "Clover Amour 4.0mm Ergonomic Crochet Hook",
          priceRange: "£6-£8",
          link: amazonProduct("UK", "B008J140QW"),
        },
        {
          id: "bundle-uk-crochet-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (Pack of 20)",
          priceRange: "£5-£7",
          link: amazonProduct("UK", "B0019KAEEC"),
        },
        {
          id: "bundle-uk-crochet-needles",
          role: "Weaving in ends",
          name: "Clover Chibi Darning Needle Set (3 Sizes)",
          priceRange: "£6-£8",
          link: amazonProduct("UK", "B003W0QT9Q"),
        },
      ],
    },
    {
      id: "uk-knitting-starter-bundle",
      unitKind: "bundle",
      title: "Knitting starter bundle",
      subtitle: "Anchored by a 100cm fixed circular needle so 200+ blanket stitches rest safely in your lap.",
      totalEstimate: "~£73-£87 total",
      items: [
        {
          id: "bundle-uk-knit-yarn",
          role: "10-ball colour pack",
          name: "Paintbox Yarns Simply DK 10-Ball Colour Pack",
          priceRange: "£24-£28",
          link: partnerShop(
            "LoveCrafts",
            "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
          ),
        },
        {
          id: "bundle-uk-knit-circular",
          role: "100cm DK circular",
          name: "ChiaoGoo Red Lace 4.0mm Fixed Circular (100cm)",
          priceRange: "£14-£17",
          link: amazonProduct("UK", "B00QXK8BHK"),
        },
        {
          id: "bundle-uk-knit-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (Pack of 20)",
          priceRange: "£5-£7",
          link: amazonProduct("UK", "B0019KAEEC"),
        },
        {
          id: "bundle-uk-knit-blocking",
          role: "Grid mats + pins",
          name: "Mardili Extra-Thick Grid Blocking Mats (9-Pack + 100 T-Pins)",
          priceRange: "£30-£35",
          link: amazonProduct("UK", "B095WHJVVK"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "colour-packs-and-bundles",
      unitKind: "assortment",
      title: "Multi-colour yarn packs",
      summary:
        "Every pick below is a genuine pre-curated multi-colour assortment (never a single-colour bulk pack), ideal for skipping undertone guesswork.",
      toolLink: {
        text: "Check how many balls per temperature band you will need before ordering:",
        href: "/loop-year/planner",
        cta: "Open Palette Planner",
      },
      pickThisIf: [
        { condition: "You want 12 bright 50g rainbow acrylic balls for swatching or motif blankets", recommendation: "Mira Handcrafts 12 x 50g Pack" },
        { condition: "You want 10 full 100g DK balls in a curated multi-colour palette ready to cast on", recommendation: "Paintbox Simply DK 10-Ball Colour Pack" },
        { condition: "You want all 109 mercerised cotton shades in 10g mini balls for granny squares or palette testing", recommendation: "Scheepjes Catona 109-Shade Colour Pack" },
      ],
      picks: [
        pick(
          "uk-mira-12-rainbow-pack",
          "Budget",
          "assortment",
          "Mira Handcrafts 12 x 50g Rainbow Acrylic Yarn Pack",
          "Mira Handcrafts",
          "12 distinct shades · 50g balls · 1,200m total",
          "£10-£14 per pack",
          "Gives you 12 genuinely different rainbow shades in one box for testing temperature gradients, crocheting daily granny squares or making a baby-sized temperature throw.",
          "50g balls hold less yardage than full 100g skeins, so a full-width adult 365-row blanket will need extra yarn.",
          [amazonProduct("UK", "B07CHM7WVJ")],
        ),
        pick(
          "uk-paintbox-simply-dk-colour-pack",
          "Mid-Range",
          "assortment",
          "Paintbox Yarns Simply DK 10-Ball Colour Pack",
          "Paintbox Yarns",
          "10 x 100g DK · curated multi-shade palettes · 2,760m total",
          "£24-£28 per pack",
          "Genuine multi-colour 10-ball themes (such as Tudor Garden or Vintage Twist) with full 100g DK balls that carry cohesive undertones straight out of the bag.",
          "Each Colour Pack ships a fixed curated shade list rather than custom pick-and-mix colours; order individual balls below if you want custom shade swaps.",
          [
            partnerShop(
              "LoveCrafts",
              "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
            ),
          ],
        ),
        pick(
          "uk-scheepjes-catona-109-pack",
          "Splurge",
          "assortment",
          "Scheepjes Catona 109-Shade Mercerised Cotton Colour Pack",
          "Scheepjes",
          "109 x 10g mini balls · 109 distinct solid shades · 100% cotton",
          "£52-£60 per pack",
          "Includes every single shade in the Catona mercerised cotton range in one box, unbeatable for crisp daily motif blankets or comparing real-life yarn colours before buying full balls.",
          "Each mini ball is 10g (25m), so it is built for small daily squares, stripes or swatching rather than full-width rows in a single shade.",
          [amazonProduct("UK", "B076JLWLW6")],
        ),
      ],
    },
    {
      id: "individual-yarns",
      unitKind: "single",
      title: "Individual yarn balls (choose your shades)",
      summary:
        "Choose each shade individually ball by ball so your busiest spring and autumn temperature bands get extra yardage without waste.",
      toolLink: {
        text: "Preview your 8 to 12 °C temperature bands before selecting individual shades:",
        href: "/loop-year/planner",
        cta: "Preview bands in Palette Planner",
      },
      pickThisIf: [
        { condition: "You want the UK craft community's #1 acrylic DK with 95 shades and 10+ multi-buy savings", recommendation: "Stylecraft Special DK" },
        { condition: "You want curated colour families that pair smoothly across 66 DK shades", recommendation: "Paintbox Yarns Simply DK" },
        { condition: "You want 100% machine-washable wool with 136 shades for an heirloom blanket", recommendation: "Cascade Yarns 220 Superwash" },
      ],
      picks: [
        pick(
          "uk-stylecraft-special-dk",
          "Budget",
          "single",
          "Stylecraft Special DK (Single 100g Ball)",
          "Stylecraft",
          "100g / 295m · DK · 95 shades · choose individually",
          "£2.25-£2.50 / 100g",
          "The UK temperature blanket staple: select your exact shades one by one from 95 reliable colours, soften it in the wash, and trigger LoveCrafts' 10-20% multi-ball discount automatically.",
          "100% acrylic can squeak slightly on plastic hooks and lacks wool's natural thermal breathability.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-gb/products/stylecraft-special-dk")],
        ),
        pick(
          "uk-paintbox-simply-dk",
          "Mid-Range",
          "single",
          "Paintbox Yarns Simply DK (Single 100g Ball)",
          "Paintbox Yarns",
          "100g / 276m · DK · 66 shades · choose individually",
          "£2.50-£2.80 / 100g",
          "Select every single shade from Paintbox's harmonious 66-colour wall with automatic 15-25% bulk savings when you add 10+ mixed balls to your basket.",
          "Slightly more prone to ply-splitting with sharp inline hooks than Stylecraft, and ships exclusively online through LoveCrafts.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk")],
        ),
        pick(
          "uk-cascade-220-superwash",
          "Splurge",
          "single",
          "Cascade Yarns 220 Superwash (Single 100g Ball)",
          "Cascade Yarns",
          "100g / 200m · DK · 100% superwash wool · 136 shades",
          "£8.39-£10.49 / 100g",
          "True 100% washable wool across 136 individual shades, delivering springy stitch definition and natural warmth for a blanket you will keep for decades.",
          "Full blanket yardage adds up fast compared with acrylic, and superwash wool stretches if hung wet rather than dried flat.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-gb/products/cascade-220-superwash")],
        ),
      ],
    },
    {
      id: "single-crochet-hooks",
      unitKind: "single",
      title: "Single ergonomic crochet hooks",
      summary:
        "Start with one workhorse 4.0mm DK hook to test handle ergonomics across your first month before investing in a full set.",
      pickThisIf: [
        { condition: "You want a cushioned 4.0mm ergonomic grip under £6", recommendation: "KnitPro Waves 4.0mm" },
        { condition: "You want r/crochet's #1 satin aluminium glide in exact 4.0mm DK gauge", recommendation: "Clover Amour 4.0mm" },
        { condition: "You crochet at night with dark yarn and want zero metallic glare", recommendation: "Tulip Etimo Red 4.0mm" },
      ],
      picks: [
        pick(
          "uk-knitpro-waves-4mm",
          "Budget",
          "single",
          "KnitPro Waves 4.0mm Ergonomic Crochet Hook",
          "KnitPro",
          "4.0mm · aluminium shaft · soft rubber grip",
          "£4-£6",
          "Colour-coded soft rubber handle eases finger fatigue during long linen-stitch rows at roughly half the price of Japanese flagship hooks.",
          "Rubber grip picks up a little lint over months of heavy use and glides slightly less slickly than Clover's brushed finish.",
          [amazonProduct("UK", "B0D4MMDX3W")],
        ),
        pick(
          "uk-clover-amour-4mm",
          "Mid-Range",
          "single",
          "Clover Amour 4.0mm Ergonomic Crochet Hook",
          "Clover",
          "4.0mm (UK 8 / US G) · brushed aluminium + elastomer grip",
          "£6-£8",
          "Brushed satin aluminium glides silently through acrylic and wool without snagging plies, paired with a securely bonded soft-touch grip.",
          "Slightly shorter metal shaft than inline hooks if you work tall treble clusters.",
          [amazonProduct("UK", "B008J140QW")],
        ),
        pick(
          "uk-tulip-etimo-red-4mm",
          "Splurge",
          "single",
          "Tulip Etimo Red 4.0mm Ergonomic Crochet Hook",
          "Tulip",
          "4.0mm · matte red Japanese finish · cushioned grip",
          "£7.50-£10",
          "Non-reflective matte red hook head reduces eye strain under evening lamps against navy or charcoal winter rows, with a sleeker, slightly pointier tip.",
          "Costs a few pounds more per hook than Clover Amour, with a subtly firmer cushion feel that comes down to hand preference.",
          [amazonProduct("UK", "B08CNMSKYH")],
        ),
      ],
    },
    {
      id: "crochet-hook-sets",
      unitKind: "set",
      title: "Complete crochet hook sets",
      summary:
        "Every pick here is a matched multi-size ergonomic hook set covering blankets, borders and future projects.",
      pickThisIf: [
        { condition: "You want warm, featherweight handles across core 3.5mm-6.0mm blanket sizes", recommendation: "Prym Ergonomics 5-Hook Set" },
        { condition: "You want all 10 core sizes from 2.25mm to 6.0mm in brushed aluminium", recommendation: "Clover Amour 10-Size Set" },
        { condition: "You want matte-red Japanese hooks, tapestry needles, ruler and zip case", recommendation: "Tulip Etimo Red 8-Hook Set" },
      ],
      picks: [
        pick(
          "uk-prym-ergo-set",
          "Budget",
          "set",
          "Prym Ergonomics 5-Hook Set (3.5mm-6.0mm)",
          "Prym",
          "5 hooks (3.5, 4.0, 4.5, 5.0, 6.0mm) · contoured synthetic",
          "£20-£25",
          "Covers every DK, aran and chunky border gauge in lightweight sculpted handles that stay warm in cold rooms and ease pinch strain.",
          "Synthetic shafts can squeak on dry acrylic yarns compared with satin aluminium hooks.",
          [amazonProduct("UK", "B07XQJXVYL")],
        ),
        pick(
          "uk-clover-amour-set",
          "Mid-Range",
          "set",
          "Clover Amour 10-Size Crochet Hook Set",
          "Clover",
          "10 hooks (2.25mm to 6.0mm) · colour-coded elastomer grips",
          "£58-£65",
          "The community benchmark full set: smooth satin tips, durable colour-coded handles and every size from fine lace borders to worsted blankets.",
          "Ships without a zippered carry case, so keep the set inside a project tote pocket.",
          [amazonProduct("UK", "B00B2CCA6W")],
        ),
        pick(
          "uk-tulip-etimo-red-set",
          "Splurge",
          "set",
          "Tulip Etimo Red 8-Hook Set with Clutch Case",
          "Tulip",
          "8 hooks (1.8mm to 5.0mm) · matte red · zip clutch + notions",
          "£95-£105",
          "Japanese matte-red finish eliminates lamp glare on dark yarn, bundled with tapestry needles, ruler and a structured zip clutch.",
          "Caps out at 5.0mm, so chunky borders or bulky blankets still require a separate larger hook.",
          [amazonProduct("UK", "B084BPRM5P")],
        ),
      ],
    },
    {
      id: "single-circular-needles",
      unitKind: "single",
      title: "Single 100cm circular knitting needles",
      summary:
        "Even when knitting a blanket flat back and forth, one 100cm cable holds 200+ stitches in your lap so the weight never strains your wrists.",
      pickThisIf: [
        { condition: "You want a smooth, colour-coded 4.0mm aluminium needle under £8", recommendation: "KnitPro Zing 4.0mm (100cm)" },
        { condition: "You prefer warm laminated wood tips with extra grip on slippery acrylic", recommendation: "KnitPro Symfonie 4.0mm (100cm)" },
        { condition: "You want r/knitting's kink-free steel cable and surgical stainless tips", recommendation: "ChiaoGoo Red Lace 4.0mm (100cm)" },
      ],
      picks: [
        pick(
          "uk-knitpro-zing-4mm",
          "Budget",
          "single",
          "KnitPro Zing 4.0mm Fixed Circular Needle (100cm)",
          "KnitPro",
          "4.0mm · 100cm cable · laser-etched aluminium",
          "£6-£8",
          "Featherweight aluminium tips with laser-etched metric sizing that never rubs off mid-year, priced right for your first DK temperature blanket.",
          "Standard nylon cord holds slightly more curl memory than ChiaoGoo's coated steel cable.",
          [amazonProduct("UK", "B010FZYCGC")],
        ),
        pick(
          "uk-knitpro-symfonie-4mm",
          "Mid-Range",
          "single",
          "KnitPro Symfonie 4.0mm Wood Fixed Circular (100cm)",
          "KnitPro",
          "4.0mm · 100cm cable · polished birchwood tips",
          "£6.50-£9",
          "Warm laminated birch tips offer gentle grip that stops stitches sliding off accidentally when putting your blanket down between evening rows.",
          "Wood tips feel slower than slick metal for fast continental knitters and need gentle care against sitting on the needle.",
          [amazonProduct("UK", "B004G3KB9W")],
        ),
        pick(
          "uk-chiaogoo-red-lace-4mm",
          "Splurge",
          "single",
          "ChiaoGoo Red Lace 4.0mm Fixed Circular (100cm)",
          "ChiaoGoo",
          "4.0mm · 100cm memory-free steel cable · surgical stainless",
          "£14-£17",
          "Satin stainless tips, seamless joins and the famous red nylon-coated steel cable with zero memory coil even after months rolled in a tote.",
          "Sharp lace points can poke your fingertip if you push stitches off the tip and can split loose plies on tight gauges.",
          [amazonProduct("UK", "B00QXK8BHK")],
        ),
      ],
    },
    {
      id: "interchangeable-needle-sets",
      unitKind: "set",
      title: "Interchangeable circular needle sets",
      summary:
        "Every pick here is a full interchangeable circular kit so you can swap tip sizes and cable lengths across blankets, borders and garments.",
      pickThisIf: [
        { condition: "You want an affordable 8-size metal interchangeable kit around £50", recommendation: "KnitPro Zing Deluxe Set" },
        { condition: "You want 9 pairs of warm laminated birch tips in a deluxe zip case", recommendation: "KnitPro Symfonie 2 Deluxe Set" },
        { condition: "You want a buy-it-for-life 13-size stainless kit with zero-memory steel cables", recommendation: "ChiaoGoo TWIST Red Lace Complete" },
      ],
      picks: [
        pick(
          "uk-knitpro-zing-set",
          "Budget",
          "set",
          "KnitPro Zing Deluxe Interchangeable Set (8 Sizes)",
          "KnitPro",
          "3.5mm to 8.0mm (8 tip pairs) · 5 in aluminium tips + cables",
          "£48-£56",
          "Covers every DK, aran and chunky blanket gauge in bright colour-coded metal tips with cables, end caps and keys packed into a zip case.",
          "Standard cables retain more curl than ChiaoGoo's steel cords; warm them briefly in hot tap water if they coil.",
          [amazonProduct("UK", "B0C9TMSDK8")],
        ),
        pick(
          "uk-knitpro-symfonie-set",
          "Mid-Range",
          "set",
          "KnitPro Symfonie 2 Deluxe Interchangeable Set (9 Sizes)",
          "KnitPro",
          "3.0mm to 8.0mm (9 tip pairs) · laminated birch + swivel cables",
          "£68-£78",
          "Polished birchwood tips stay warm in the hand during winter knitting sessions and pair cleanly with KnitPro's flexible swivel cords.",
          "Wood tips are more fragile under heavy pressure than stainless steel, especially in the 3.0mm-3.5mm sizes.",
          [amazonProduct("UK", "B0GX99X9FJ")],
        ),
        pick(
          "uk-chiaogoo-twist-complete",
          "Splurge",
          "set",
          "ChiaoGoo TWIST Red Lace Complete Interchangeable Set",
          "ChiaoGoo",
          "2.75mm to 10.0mm (13 tip pairs) · red steel cables + case",
          "£205-£225",
          "Buy-once surgical stainless kit covering lace, DK blankets and bulky sweaters with flush screw joins and zero-memory red steel cables.",
          "Overkill if you only knit one blanket a year; a single fixed 100cm Red Lace needle gives you the same feel for £15.",
          [amazonProduct("UK", "B00PKT5WMC")],
        ),
      ],
    },
    {
      id: "blocking-mats",
      unitKind: "set",
      title: "Interlocking blocking mat sets",
      summary:
        "Every pick here is a matched 9-tile interlocking foam blocking mat set for squaring up 365 rows or granny squares once December is cast off.",
      pickThisIf: [
        { condition: "You want an affordable 9-pack with alignment grids and 100 T-pins included", recommendation: "9-Pack Grid Blocking Mats Kit" },
        { condition: "You want KnitPro's dense, dependable foam tiles in a neat zip bag", recommendation: "KnitPro Lace Blocking Mats (9-Pack)" },
        { condition: "You want extra-thick steam-safe grid mats, 100 T-pins and storage bag", recommendation: "Mardili Extra-Thick 9-Pack + T-Pins" },
      ],
      picks: [
        pick(
          "uk-budget-blocking-mats-9",
          "Budget",
          "set",
          "9-Pack Interlocking Grid Blocking Mats + 100 T-Pins",
          "Generic Craft",
          "9 interlocking grid tiles · 100 T-pins · carry bag",
          "£18-£22",
          "Everything needed to pin straight blanket edges and square granny motifs right out of the box for under £22.",
          "Foam tiles can carry a faint new-EVA scent for a day; air them flat before blocking pale yarn.",
          [amazonProduct("UK", "B0FJ5R68T8")],
        ),
        pick(
          "uk-knitpro-blocking-mats",
          "Mid-Range",
          "set",
          "KnitPro Lace Blocking Mats (Pack of 9)",
          "KnitPro",
          "9 interlocking 30 x 30cm tiles · zip carry bag",
          "£23-£28",
          "Consistent, dense EVA foam from a trusted knitting brand snaps cleanly into long strips for blanket panels and stores flat between projects.",
          "No printed measurement grid and no T-pins included, so pair it with stainless T-pins separately.",
          [amazonProduct("UK", "B00FF1708E")],
        ),
        pick(
          "uk-mardili-blocking-mats",
          "Splurge",
          "set",
          "Mardili Extra-Thick Grid Blocking Mats (9-Pack + 100 T-Pins)",
          "Mardili",
          "9 extra-thick 30 x 30cm grid mats · 100 T-pins · storage bag",
          "£30-£35",
          "Extra-thick heat-safe foam handles gentle steam-blocking on acrylic blankets without warping, while crisp printed grids keep corners square.",
          "Full double-bed blankets eventually benefit from a second 9-pack if you want to block the entire length in one go.",
          [amazonProduct("UK", "B095WHJVVK")],
        ),
      ],
    },
    {
      id: "yarn-storage",
      unitKind: "single",
      title: "Multi-colour yarn storage totes",
      summary:
        "Keep 8 to 12 active temperature shades untangled beside your sofa with internal dividers, feed grommets and dedicated hook or needle pockets.",
      pickThisIf: [
        { condition: "You want a compact, washable everyday project tote under £20", recommendation: "Coopay Canvas Knitting Tote" },
        { condition: "You want a roomy canvas organiser built to hold a growing blanket plus active balls", recommendation: "Large Canvas Yarn Organiser" },
        { condition: "You want structured pockets, grommets and dedicated circular needle slots", recommendation: "LAVIEVERT Structured Knitting Tote" },
      ],
      picks: [
        pick(
          "uk-coopay-tote",
          "Budget",
          "single",
          "Coopay Canvas Knitting & Yarn Project Tote",
          "Coopay",
          "Lightweight canvas · outer tool pockets · zip top",
          "£16-£20",
          "Neat, easy-carry bag for storing your working week's temperature colours, scissors, stitch markers and hooks away from pets.",
          "Holds active skeins and smaller blankets well, though a full 365-row double throw will outgrow it by autumn.",
          [amazonProduct("UK", "B08BHXV651")],
        ),
        pick(
          "uk-large-canvas-tote",
          "Mid-Range",
          "single",
          "Large Canvas Knitting & Blanket Organiser Tote",
          "Craft Organiser",
          "High-capacity canvas · inner compartments · wide handles",
          "£24-£29",
          "Generous main chamber holds both your active multi-colour palette and a bulky mid-year blanket roll without cramping your working ball.",
          "Soft canvas sides relax when mostly empty, so it stands best once loaded with several 100g balls.",
          [amazonProduct("UK", "B0HDGXTQP7")],
        ),
        pick(
          "uk-lavievert-tote",
          "Splurge",
          "single",
          "LAVIEVERT Structured Multi-Skein Knitting Tote Bag",
          "LAVIEVERT",
          "Structured body · top feed grommets · needle & hook sleeves",
          "£28-£33",
          "Stands upright beside an armchair even half-full, feeds working strands cleanly through top grommets, and keeps hooks and 100cm circulars neatly separated.",
          "Bulkier to pack flat for travel compared with soft collapsible canvas totes.",
          [amazonProduct("UK", "B07TLS98ZB")],
        ),
      ],
    },
  ],
};

const usSupplies: RegionalCatalog = {
  currencyLabel: "US ($)",
  unitNote: "US hook letters (G/H), US needle sizes (6/8), 3.5 oz skeins and US stockists.",
  bundlesHeading: "Complete temperature blanket starter bundles",
  bundlesIntro:
    "Equal first-class starter kits for crocheters and knitters. Every link goes straight to its verified US product page.",
  bundles: [
    {
      id: "us-crochet-starter-bundle",
      unitKind: "bundle",
      title: "Crochet starter bundle",
      subtitle: "Matched US starter checklist with a 10-ball coordinated palette, Clover Amour hook and end-weaving essentials.",
      totalEstimate: "~$66-$78 total",
      items: [
        {
          id: "bundle-us-crochet-yarn",
          role: "10-ball color pack",
          name: "Paintbox Yarns Simply DK 10-Ball Color Pack",
          priceRange: "$42-$48",
          link: partnerShop(
            "LoveCrafts",
            "https://www.lovecrafts.com/en-us/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
          ),
        },
        {
          id: "bundle-us-crochet-hook",
          role: "Size H / 5.0mm hook",
          name: "Clover Amour Crochet Hook, Size H (5.0mm)",
          priceRange: "$9-$11",
          link: amazonProduct("US", "B008J140RQ"),
        },
        {
          id: "bundle-us-crochet-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (20-Pack)",
          priceRange: "$6-$8",
          link: amazonProduct("US", "B0019KAEEC"),
        },
        {
          id: "bundle-us-crochet-needles",
          role: "Weaving in ends",
          name: "Clover Chibi Darning Needle Set (3 Sizes)",
          priceRange: "$9-$11",
          link: amazonProduct("US", "B003W0QT9Q"),
        },
      ],
    },
    {
      id: "us-knitting-starter-bundle",
      unitKind: "bundle",
      title: "Knitting starter bundle",
      subtitle: "Built around a 40-inch US 8 circular cable so 200+ blanket stitches rest comfortably in your lap.",
      totalEstimate: "~$115-$134 total",
      items: [
        {
          id: "bundle-us-knit-yarn",
          role: "10-ball color pack",
          name: "Paintbox Yarns Simply DK 10-Ball Color Pack",
          priceRange: "$42-$48",
          link: partnerShop(
            "LoveCrafts",
            "https://www.lovecrafts.com/en-us/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
          ),
        },
        {
          id: "bundle-us-knit-circular",
          role: "40 in US 8 circular",
          name: "ChiaoGoo Red Lace 40-Inch Fixed Circular (US 8 / 5mm)",
          priceRange: "$11-$14",
          link: amazonProduct("US", "B00QXK8C2E"),
        },
        {
          id: "bundle-us-knit-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (20-Pack)",
          priceRange: "$6-$8",
          link: amazonProduct("US", "B0019KAEEC"),
        },
        {
          id: "bundle-us-knit-blocking",
          role: "Grid mats + pins",
          name: "KnitIQ Extra-Thick Grid Blocking Mats (9-Pack + 100 T-Pins)",
          priceRange: "$56-$64",
          link: amazonProduct("US", "B01FVI1IGK"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "colour-packs-and-bundles",
      unitKind: "assortment",
      title: "Multi-color yarn packs",
      summary:
        "Every pick below is a true multi-color assortment pack (never a single-color bulk pack) so you can start swatching or stitching right away.",
      toolLink: {
        text: "Check how many skeins each °F temperature band will use across 365 days:",
        href: "/loop-year/planner",
        cta: "Open Palette Planner",
      },
      pickThisIf: [
        { condition: "You want 12 distinct rainbow skeins for granny squares or palette swatching", recommendation: "Mira Handcrafts 12-Skein Pack" },
        { condition: "You want 10 full 3.5 oz #3 DK balls in a curated sofa-friendly palette", recommendation: "Paintbox Simply DK 10-Ball Color Pack" },
        { condition: "You want all 109 mercerized cotton shades in 10g mini balls for motif blankets", recommendation: "Scheepjes Catona 109-Shade Pack" },
      ],
      picks: [
        pick(
          "us-mira-12-rainbow-pack",
          "Budget",
          "assortment",
          "Mira Handcrafts 12-Skein Rainbow Acrylic Yarn Pack",
          "Mira Handcrafts",
          "12 distinct rainbow shades · starter skeins · 1,300 yd",
          "$23-$28 per pack",
          "Instant 12-color rainbow assortment for crocheting mini daily squares, testing temperature color order or building a compact lap blanket.",
          "Smaller skeins do not cover a full queen-width 365-row throw; buy full 3.5 oz balls for large adult blankets.",
          [amazonProduct("US", "B07CHM7WVJ")],
        ),
        pick(
          "us-paintbox-simply-dk-color-pack",
          "Mid-Range",
          "assortment",
          "Paintbox Yarns Simply DK 10-Ball Color Pack",
          "Paintbox Yarns",
          "10 x 3.5 oz (100g) · curated multi-shade palettes · #3 DK",
          "$42-$48 per pack",
          "Lighter #3 DK weight keeps a 365-row blanket much less heavy than US worsted yarn, with pre-coordinated 10-color themes like Wanderlust and Tudor Garden.",
          "Ships fixed themed palettes rather than pick-your-own colors; choose single balls below if you want custom shades.",
          [
            partnerShop(
              "LoveCrafts",
              "https://www.lovecrafts.com/en-us/products/paintbox-yarns-simply-dk-10-ball-colour-pack",
            ),
          ],
        ),
        pick(
          "us-scheepjes-catona-109-pack",
          "Splurge",
          "assortment",
          "Scheepjes Catona 109-Shade Mercerized Cotton Color Pack",
          "Scheepjes",
          "109 x 10g mini balls · 109 distinct solid shades · 100% cotton",
          "$85-$95 per pack",
          "Every shade in the Catona mercerized cotton line in one box, ideal for crisp granny-square temperature blankets or comparing real colors in daylight before ordering full skeins.",
          "Each mini ball holds 10g (27 yd), so it is designed for motifs, small stripes and swatching rather than full-width rows.",
          [amazonProduct("US", "B076JLWLW6")],
        ),
      ],
    },
    {
      id: "individual-yarns",
      unitKind: "single",
      title: "Individual yarn balls (choose your shades)",
      summary:
        "Choose your shades individually skein by skein so high-frequency spring and fall °F bands get extra yardage with zero wasted colors.",
      toolLink: {
        text: "Balance your 8 to 12 °F ranges on a 30-day sample strip first:",
        href: "/loop-year/planner",
        cta: "Preview bands in Palette Planner",
      },
      pickThisIf: [
        { condition: "You want 99 dependable #3 DK shades at a budget per-ball price", recommendation: "Stylecraft Special DK" },
        { condition: "You want curated color families with 15-25% bulk discounts on 10+ mixed balls", recommendation: "Paintbox Yarns Simply DK" },
        { condition: "You want 100% machine-washable wool across 91 shades for an heirloom blanket", recommendation: "Cascade Yarns 220 Superwash" },
      ],
      picks: [
        pick(
          "us-stylecraft-special-dk",
          "Budget",
          "single",
          "Stylecraft Special DK (Single 3.5 oz Ball)",
          "Stylecraft",
          "3.5 oz / 323 yd · #3 DK · 99 shades · choose individually",
          "$3.43-$4.29 / ball",
          "Beloved on r/temperatureblanket for keeping 365-row throws lighter than heavy worsted yarn; pick exact shades one by one from 99 colors.",
          "100% acrylic feels crisper than wool until washed, and ships online via LoveCrafts rather than local big-box stores.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-us/products/stylecraft-special-dk")],
        ),
        pick(
          "us-paintbox-simply-dk",
          "Mid-Range",
          "single",
          "Paintbox Yarns Simply DK (Single 3.5 oz Ball)",
          "Paintbox Yarns",
          "3.5 oz / 302 yd · #3 DK · 64 shades · choose individually",
          "$4.25-$4.75 / ball",
          "Select every individual shade from Paintbox's coordinated 64-color wall, with automatic 15-25% basket savings when ordering 10+ mixed skeins.",
          "Slightly softer twist can split if you work fast with very pointy hooks, and LoveCrafts US is the sole stockist.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-us/products/paintbox-yarns-simply-dk")],
        ),
        pick(
          "us-cascade-220-superwash",
          "Splurge",
          "single",
          "Cascade Yarns 220 Superwash (Single 3.5 oz Skein)",
          "Cascade Yarns",
          "3.5 oz / 219 yd · DK / light worsted · 100% superwash wool · 91 shades",
          "$10.69-$14.25 / skein",
          "r/knitting's washable-wool benchmark: choose your exact palette individually across 91 rich shades with springy stitch bounce.",
          "Full-blanket yardage easily exceeds $150, and superwash wool stretches if washed hot or hung wet.",
          [partnerShop("LoveCrafts", "https://www.lovecrafts.com/en-us/products/cascade-220-superwash")],
        ),
      ],
    },
    {
      id: "single-crochet-hooks",
      unitKind: "single",
      title: "Single ergonomic crochet hooks",
      summary:
        "Test one Size H (5.0mm) workhorse hook on your swatch and first month of rows before committing to a full multi-size set.",
      pickThisIf: [
        { condition: "You want a featherlight warm handle under $10", recommendation: "Prym Ergonomics Size H (5.0mm)" },
        { condition: "You want r/crochet's #1 satin aluminum glide in Size H", recommendation: "Clover Amour Size H (5.0mm)" },
        { condition: "You crochet under lamps with dark yarn and want a glare-free matte finish", recommendation: "Tulip Etimo Red Size 8 (5.0mm)" },
      ],
      picks: [
        pick(
          "us-prym-ergo-h",
          "Budget",
          "single",
          "Prym Ergonomics Size H (5.0mm) Crochet Hook",
          "Prym",
          "US H / 5.0mm · contoured synthetic handle",
          "$7.50-$10",
          "Featherweight sculpted body feels immediately warm in winter hands and eases pinch tension across long blanket rows.",
          "Synthetic shaft glides a touch slower on dry acrylic yarns than brushed aluminum hooks.",
          [amazonProduct("US", "B07YYHNZSK")],
        ),
        pick(
          "us-clover-amour-h",
          "Mid-Range",
          "single",
          "Clover Amour Size H (5.0mm) Ergonomic Crochet Hook",
          "Clover",
          "US H / 5.0mm · brushed aluminum + elastomer grip",
          "$9-$11",
          "Satin-smooth aluminum sails through acrylic and superwash wool without splitting plies, paired with a securely bonded soft grip.",
          "Switch to a Size G (4.0mm) hook if you prefer tight stitch tension on #3 DK yarns.",
          [amazonProduct("US", "B008J140RQ")],
        ),
        pick(
          "us-tulip-etimo-red-h",
          "Splurge",
          "single",
          "Tulip Etimo Red Size 8 (5.0mm) Ergonomic Crochet Hook",
          "Tulip",
          "US H / 5.0mm · matte red Japanese finish · soft cushion",
          "$15-$18",
          "Non-reflective matte red hook tip cuts glare against dark winter stripes and offers a sleeker, finely tapered head.",
          "Noticeably pricier per hook than Clover Amour; mostly worth it if you love a firmer cushion grip.",
          [amazonProduct("US", "B08C6RS7GS")],
        ),
      ],
    },
    {
      id: "crochet-hook-sets",
      unitKind: "set",
      title: "Complete crochet hook sets",
      summary:
        "Every pick here is a complete multi-size ergonomic hook set covering DK, worsted, borders and future projects.",
      pickThisIf: [
        { condition: "You want 14 full sizes from B (2mm) to N (10mm) plus a zip case under $20", recommendation: "Yarniss 14-Size Set" },
        { condition: "You want r/crochet's perennial favorite 10-size aluminum set", recommendation: "Clover Amour 10-Size Set" },
        { condition: "You want Japanese matte-red hooks, tapestry needles, ruler and clutch", recommendation: "Tulip Etimo Red 8-Hook Set" },
      ],
      picks: [
        pick(
          "us-yarniss-14-set",
          "Budget",
          "set",
          "Yarniss 14-Size Ergonomic Crochet Hook Set (2.0-10.0mm)",
          "Yarniss",
          "14 hooks (US B to N) · cushioned handles · floral zip case",
          "$13-$18",
          "Covers everything from fine borders to bulky throws in one zippered case for less than the price of two premium single hooks.",
          "Aluminum shafts have slightly more drag than Clover Amour and silicone sleeves can loosen after heavy multi-year use.",
          [amazonProduct("US", "B07RNNL6RT")],
        ),
        pick(
          "us-clover-amour-set",
          "Mid-Range",
          "set",
          "Clover Amour 10-Size Crochet Hook Set (B-J)",
          "Clover",
          "10 hooks (US B / 2.25mm to J / 6.0mm) · color-coded grips",
          "$42-$48",
          "r/crochet's top long-term set: buttery satin tips, permanently bonded elastomer handles and every core blanket gauge.",
          "Does not include a zippered pouch; store the hooks in your project tote sleeves.",
          [amazonProduct("US", "B00B2CCA6W")],
        ),
        pick(
          "us-tulip-etimo-red-set",
          "Splurge",
          "set",
          "Tulip Etimo Red 8-Hook Set with Case",
          "Tulip",
          "8 hooks (1.8mm to US H / 5.0mm) · matte red · clutch case",
          "$105-$115",
          "Non-reflective matte red tips reduce eye fatigue during evening stitching, paired with darning needles, ruler and a tailored zip case.",
          "Stops at US H (5.0mm), so bulky stitches or loose worsted gauges need a separate I or J hook.",
          [amazonProduct("US", "B084BPRM5P")],
        ),
      ],
    },
    {
      id: "single-circular-needles",
      unitKind: "single",
      title: "Single 40-inch circular knitting needles",
      summary:
        "Even for flat back-and-forth blankets, one 40-inch circular cable carries 200+ stitches in your lap instead of straining your wrists.",
      pickThisIf: [
        { condition: "You want a light, laser-etched US 8 aluminum circular around $10", recommendation: "KnitPro Zing 40 in (US 8)" },
        { condition: "You want zero-memory red steel cables and flush surgical stainless joins", recommendation: "ChiaoGoo Red Lace 40 in (US 8)" },
        { condition: "You want German ergonomic squared tips that ease hand tension", recommendation: "Addi Rocket 2 Squared 40 in (US 8)" },
      ],
      picks: [
        pick(
          "us-knitpro-zing-us8",
          "Budget",
          "single",
          "KnitPro Zing 40-Inch Fixed Circular (US 8 / 5.0mm)",
          "KnitPro",
          "US 8 (5.0mm) · 40 in cable · laser-printed aluminum",
          "$9-$12",
          "Color-coded aluminum with laser-etched sizes that stay legible all year, offering smooth stitch glide at an entry price.",
          "Nylon cord keeps more curl memory than ChiaoGoo's coated steel cable.",
          [amazonProduct("US", "B010FZYFG4")],
        ),
        pick(
          "us-chiaogoo-red-lace-us8",
          "Mid-Range",
          "single",
          "ChiaoGoo Red Lace 40-Inch Fixed Circular (US 8 / 5.0mm)",
          "ChiaoGoo",
          "US 8 (5.0mm) · 40 in memory-free steel cable · stainless",
          "$11-$14",
          "r/knitting's workhorse favorite: satin surgical stainless tips, snag-free joins and a kink-free red cable that supports heavy blankets effortlessly.",
          "Pointed lace tips can split loosely twisted yarns if you knit tightly.",
          [amazonProduct("US", "B00QXK8C2E")],
        ),
        pick(
          "us-addi-rocket-squared-us8",
          "Splurge",
          "single",
          "Addi Rocket 2 Squared 40-Inch Fixed Circular (US 8 / 5.0mm)",
          "Addi",
          "US 8 (5.0mm) · 40 in blue cord · textured ergonomic squared brass",
          "$16-$20",
          "Subtle rounded-square German tips with micro-textured ridges encourage relaxed grip tension and super-even garter or stockinette rows.",
          "Slightly textured surface feels less ultra-slick than classic round nickel needles.",
          [amazonProduct("US", "B07VLJGG3P")],
        ),
      ],
    },
    {
      id: "interchangeable-needle-sets",
      unitKind: "set",
      title: "Interchangeable circular needle sets",
      summary:
        "Every pick here is a full interchangeable circular kit for knitters tackling blankets, ribbed borders and sweaters.",
      pickThisIf: [
        { condition: "You want warm laminated wood tips from US 4 to US 11 under $85", recommendation: "Knit Picks Mosaic Wood Set" },
        { condition: "You want smooth, artisan birchwood tips in a grey denim roll", recommendation: "Lykke Driftwood 5-Inch Set" },
        { condition: "You want a buy-once 13-size stainless set with zero-memory red steel cables", recommendation: "ChiaoGoo TWIST Red Lace Complete" },
      ],
      picks: [
        pick(
          "us-knitpicks-mosaic-set",
          "Budget",
          "set",
          "Knit Picks Mosaic Wood Interchangeable Set (US 4-11)",
          "Knit Picks",
          "9 tip pairs (US 4 to US 11) · laminated birch + 4 cables",
          "$72-$84",
          "Warm, smooth laminated wood tips in every core blanket and sweater gauge, offering serious interchangeable value under $85.",
          "Plastic cables keep more curl than steel cords, and wood tips need gentle handling on smaller sizes.",
          [amazonProduct("US", "B07D3DPNSR")],
        ),
        pick(
          "us-lykke-driftwood-set",
          "Mid-Range",
          "set",
          "Lykke Driftwood 5-Inch Interchangeable Knitting Needle Set",
          "Lykke",
          "12 tip pairs (US 4 to US 17) · handcrafted birch · grey denim case",
          "$128-$142",
          "Hand-finished smooth driftwood birch feels warm and effortless across long evening rows, packed in a handsome denim zip case covering up to bulky US 17.",
          "Includes smooth swivel/fixed nylon cords rather than steel cables, and wood tips wear slower than metal for speed knitters.",
          [amazonProduct("US", "B01N65DN6I")],
        ),
        pick(
          "us-chiaogoo-twist-complete",
          "Splurge",
          "set",
          "ChiaoGoo TWIST Red Lace Complete Interchangeable Set",
          "ChiaoGoo",
          "13 tip pairs (US 2 to US 15) · red steel cables + zip organizer",
          "$205-$228",
          "Lifetime surgical-stainless set spanning fine lace to chunky borders with rock-solid screw joins and zero-memory coated steel cables.",
          "Unnecessary if you only knit one blanket a year; a single 40-inch Red Lace fixed needle gives you the same glide for $12.",
          [amazonProduct("US", "B00PKT5WMC")],
        ),
      ],
    },
    {
      id: "blocking-mats",
      unitKind: "set",
      title: "Interlocking blocking mat sets",
      summary:
        "Every pick here is a matched 9-tile interlocking 12 x 12 inch blocking mat set to straighten edges and square granny motifs after bind-off.",
      pickThisIf: [
        { condition: "You want simple interlocking 12 x 12 in mats under $25", recommendation: "Mr. Pen 9-Pack Blocking Mats" },
        { condition: "You want alignment grids plus 150 T-pins in one mid-priced kit", recommendation: "Olikraft 9-Pack + 150 T-Pins" },
        { condition: "You want extra-thick heat-safe grid mats and 100 T-pins built for heavy throws", recommendation: "KnitIQ Extra-Thick 9-Pack" },
      ],
      picks: [
        pick(
          "us-mr-pen-blocking-mats",
          "Budget",
          "set",
          "Mr. Pen 9-Pack Interlocking Blocking Mats (12 x 12 in)",
          "Mr. Pen",
          "9 interlocking 12 x 12 in EVA tiles · 0.38 in thick",
          "$21-$25",
          "Affordable interlocking tiles configure into long strips for scarves and blanket panels without breaking the budget.",
          "Thinner 0.38-inch foam and no T-pins in the box; step up if you pin heavy wet wool throws.",
          [amazonProduct("US", "B0DR5Q6BCK")],
        ),
        pick(
          "us-olikraft-blocking-mats",
          "Mid-Range",
          "set",
          "Olikraft 9-Pack Grid Blocking Mats + 150 T-Pins",
          "Olikraft",
          "9 interlocking grid tiles · 150 T-pins · carry bag",
          "$26-$31",
          "Includes printed alignment grids and a generous 150 T-pin tub right out of the box so you can pin long straight blanket borders immediately.",
          "Slightly lighter foam density than KnitIQ's extra-thick tiles if you steam-block regularly.",
          [amazonProduct("US", "B0HK1JFD5W")],
        ),
        pick(
          "us-knitiq-blocking-mats",
          "Splurge",
          "set",
          "KnitIQ Extra-Thick Grid Blocking Mats (9-Pack + 100 T-Pins)",
          "KnitIQ",
          "9 extra-thick 12 x 12 in grid mats · 100 T-pins · clear bag",
          "$56-$64",
          "Deep 1-inch printed grids make squaring blanket corners foolproof, heat-resistant foam handles steam-blocking acrylic safely, and 100 rustproof T-pins come included.",
          "Full queen-sized blankets usually need two 9-packs to block the entire piece flat at once.",
          [amazonProduct("US", "B01FVI1IGK")],
        ),
      ],
    },
    {
      id: "yarn-storage",
      unitKind: "single",
      title: "Multi-color yarn storage totes",
      summary:
        "Keep 8 to 12 active temperature skeins untangled beside your favorite chair with internal dividers, feed grommets and tool pockets.",
      pickThisIf: [
        { condition: "You want a compact, grab-and-go tote under $23 for active daily colors", recommendation: "PAVILIA Compact Yarn Tote" },
        { condition: "You want a padded upright tote with internal skein dividers (bag only)", recommendation: "Yarwo Padded Divided Tote" },
        { condition: "You want a structured high-capacity tote built for multi-skein blankets", recommendation: "PAVILIA Large Yarn Organizer Bag" },
      ],
      picks: [
        pick(
          "us-pavilia-compact-tote",
          "Budget",
          "single",
          "PAVILIA Compact Yarn Storage Tote Bag",
          "PAVILIA",
          "Compact structured canvas · feed grommets · outer pockets",
          "$18-$23",
          "Lightweight everyday tote keeps your working week's temperature shades, locking stitch markers and hook neatly together away from pets.",
          "Holds active working skeins well, though a full 365-row worsted blanket will outgrow the main pocket by fall.",
          [amazonProduct("US", "B0BBZ5J6S9")],
        ),
        pick(
          "us-yarwo-divided-tote",
          "Mid-Range",
          "single",
          "Yarwo Padded Divided Knitting & Crochet Tote Bag",
          "Yarwo",
          "Heavy-duty padded nylon · two main sections plus four yarn pockets · single bag",
          "$32-$38",
          "Thick padded walls stand upright beside an armchair even when empty, with two main sections plus four open yarn pockets keeping active temperature colors untangled.",
          "Slightly firmer nylon shell folds less flat for suitcase packing than soft canvas totes.",
          [amazonProduct("US", "B08HK81VBJ")],
        ),
        pick(
          "us-pavilia-large-bag",
          "Splurge",
          "single",
          "PAVILIA Large Knitting & Blanket Yarn Organizer Bag",
          "PAVILIA",
          "Extra-large charcoal canvas · 6 grommets · shoulder strap",
          "$39-$46",
          "Six top yarn grommets feed multiple active colors tangle-free with the lid zipped shut, and the deep interior holds both active skeins and a growing throw.",
          "More bag than you need if you store your blanket in a living-room basket and only carry one skein at a time.",
          [amazonProduct("US", "B09MBGYWWT")],
        ),
      ],
    },
  ],
};

export const supplies: Kit = {
  app: "loop-year",
  path: "/loop-year/supplies",
  pillClass: "ly-pill",
  eyebrow: "Curated crochet & knitting supplies",
  title: "Loop Year Supplies & Yarn Kit",
  navLabel: "Yarn & supplies",
  calloutHeading: "Curated yarn & supplies kit",
  calloutSummary:
    "UK and US multi-colour yarn packs, individual shade lines, single hooks vs hook sets, circular needles vs interchangeable kits and blocking mats.",
  calloutCta: "Browse yarn & supplies",
  description:
    "UK and US shopping guide for temperature blanket multi-colour yarn packs, individual yarn balls, single crochet hooks, hook sets, circular knitting needles, interchangeable sets, blocking mats and yarn totes.",
  intro:
    "A 365-row temperature blanket asks a lot from your yarn and tools, whether you crochet or knit. Switch between UK and US below for local brands, metric or US hook and needle sizes, starter bundles and strictly apples-to-apples comparisons separating single tools from full sets.",
  regions: {
    UK: ukSupplies,
    US: usSupplies,
  },
};

export const kitchen: Kit = {
  app: "roast-conductor",
  path: "/roast-conductor/kit",
  pillClass: "rc-pill",
  eyebrow: "Curated roast equipment",
  title: "Roast Conductor Kitchen Kit",
  navLabel: "Kitchen kit",
  calloutHeading: "Curated Sunday roast kitchen kit",
  calloutSummary:
    "UK and US instant-read thermometers, leave-in probes, oven dials, roasting pans with racks, potato trays, carving knives, grooved boards and fat separators.",
  calloutCta: "Browse kitchen kit",
  description:
    "UK and US shopping guide for instant-read thermometers, leave-in oven probes, oven dials, roasting pans with racks, crispy potato trays, carving knives, carving boards and gravy fat separators.",
  intro:
    "Roast Conductor handles the backwards timetable, while accurate internal temperatures and steady oven heat handle the rest. Switch between UK and US below for local brands, metric or imperial pan sizes, starter bundles and apples-to-apples picks across every tier.",
  regions: {
    UK: ukRoast,
    US: usRoast,
  },
};

const kitsByApp: Partial<Record<string, Kit>> = {
  "roast-conductor": kitchen,
  "loop-year": supplies,
};

export function kitForApp(app: string): Kit | null {
  return kitsByApp[app] ?? null;
}

export type Market = "UK" | "US";
type PriceTier = "Budget" | "Mid-Range" | "Splurge";

type DirectShop =
  | "LoveCrafts"
  | "Wool Warehouse"
  | "WoolBox"
  | "Hobbii"
  | "WEBS (Yarn.com)"
  | "Thermapen UK"
  | "ThermoWorks"
  | "Harts of Stur";

type Retailer = "Amazon UK" | "Amazon US" | DirectShop;

// Approved Associates tracking IDs by marketplace.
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

function shop(retailer: DirectShop, href: string): Destination {
  return { retailer, href, paid: false };
}

function pick(
  id: string,
  tier: PriceTier,
  name: string,
  brand: string,
  spec: string,
  priceRange: string,
  whyGetIt: string,
  whySkipIt: string,
  links: Destination[],
): KitPick {
  return { id, tier, name, brand, spec, priceRange, whyGetIt, whySkipIt, links };
}

const ukRoast: RegionalCatalog = {
  currencyLabel: "UK (£)",
  unitNote: "Metric sizes (cm, 1L, °C) and UK-stocked cookware.",
  bundlesHeading: "Complete roast kit bundles",
  bundlesIntro:
    "Skip comparing every shelf and grab a matched set. Every item below links straight to its UK product page.",
  bundles: [
    {
      id: "uk-essential-roast-bundle",
      title: "Essential upgrade bundle",
      subtitle: "Three sub-£60 fixes for dry meat, lying oven dials and greasy pan gravy.",
      totalEstimate: "~£50-£64 total",
      items: [
        {
          id: "bundle-uk-tp19",
          role: "Instant-read probe",
          name: "ThermoPro TP19 Waterproof Digital Thermometer",
          priceRange: "£17-£22",
          link: amazonProduct("UK", "B07R18W3W1"),
        },
        {
          id: "bundle-uk-oxo-oven",
          role: "Oven cavity check",
          name: "OXO Good Grips Precision Analogue Oven Thermometer",
          priceRange: "£14-£18",
          link: amazonProduct("UK", "B074NJBN1S"),
        },
        {
          id: "bundle-uk-oxo-fat-sep",
          role: "Clean pan gravy",
          name: "OXO Good Grips Good Gravy 1L Fat Separator",
          priceRange: "£18-£24",
          link: amazonProduct("UK", "B0002YTGIQ"),
        },
      ],
    },
    {
      id: "uk-all-out-roast-bundle",
      title: "All-out Sunday roast bundle",
      subtitle: "Buy-once UK kitchen kit for big rib roasts, Christmas turkey and crisp roasties.",
      totalEstimate: "~£255-£305 total",
      items: [
        {
          id: "bundle-uk-thermapen-one",
          role: "1-second probe",
          name: "ETI Thermapen ONE (made in Worthing, UK)",
          priceRange: "£74-£85",
          link: shop("Thermapen UK", "https://thermapen.co.uk/products/thermapen-one"),
        },
        {
          id: "bundle-uk-meater-plus",
          role: "Leave-in wireless probe",
          name: "MEATER Plus 50m Wireless Smart Probe",
          priceRange: "£89-£99",
          link: amazonProduct("UK", "B07H8WTFHW"),
        },
        {
          id: "bundle-uk-judge-roaster",
          role: "Roasting pan & rack",
          name: "Judge Large Stainless Roasting Pan with Rack (42 x 30cm)",
          priceRange: "£35-£48",
          link: amazonProduct("UK", "B001C80UJU"),
        },
        {
          id: "bundle-uk-victorinox-wood",
          role: "Carving knife",
          name: "Victorinox Wood 20cm Carving Knife",
          priceRange: "£42-£55",
          link: amazonProduct("UK", "B07B6HXQ9F"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "instant-read-thermometers",
      title: "Instant-read thermometers",
      summary:
        "Probe the centre of the joint in seconds instead of guessing by minutes per kilogram.",
      toolLink: {
        text: "Need a backwards roast schedule before you start?",
        href: "/roast-conductor/calculator",
        cta: "Open timing calculator",
      },
      pickThisIf: [
        { condition: "You want a fast, waterproof starter probe under £25", recommendation: "ThermoPro TP19" },
        { condition: "You want British ETI build quality on Amazon UK without full flagship cost", recommendation: "ETI SuperFast Thermapen Classic" },
        { condition: "You cook Sunday roasts every week and want 1-second readings for a decade", recommendation: "ETI Thermapen ONE" },
      ],
      picks: [
        pick(
          "uk-thermopro-tp19",
          "Budget",
          "ThermoPro TP19 Waterproof Digital Thermometer",
          "ThermoPro",
          "2-3s thermocouple · IP67 · °C / °F",
          "£17-£22",
          "Fast thermocouple sensor, auto-rotating backlit screen, motion wake and magnetic back so it lives on the fridge right next to your cooker.",
          "Slightly thicker probe tip leaves a wider mark in smaller chicken breasts, and hinge tension loosens faster than an ETI Thermapen after years of daily use.",
          [amazonProduct("UK", "B07R18W3W1")],
        ),
        pick(
          "uk-eti-thermapen-classic",
          "Mid-Range",
          "ETI SuperFast Thermapen 3 Classic",
          "ETI",
          "3s reading · ±0.4°C · made in UK",
          "£45-£55",
          "Built in Worthing, West Sussex with a slim needle tip, laboratory calibration certificate and legendary longevity at a lower price than the ONE.",
          "No backlight and no auto-rotating display, so checking a joint in a dim winter oven takes a quick tilt.",
          [amazonProduct("UK", "B0747RHDMK")],
        ),
        pick(
          "uk-eti-thermapen-one",
          "Splurge",
          "ETI Thermapen ONE",
          "ETI",
          "1s reading · ±0.3°C · IP67 · 5-year guarantee",
          "£74-£85",
          "True 1-second readout with a 360-degree auto-rotating backlit display, single AAA battery and a five-year UK warranty. The buy-once benchmark for roasts and steaks.",
          "Overkill if you only roast meat a few times a year; the ThermoPro TP19 gets you 90% of the benefit for a quarter of the spend.",
          [shop("Thermapen UK", "https://thermapen.co.uk/products/thermapen-one")],
        ),
      ],
    },
    {
      id: "leave-in-probes",
      title: "Leave-in & wireless oven probes",
      summary:
        "Stays inside the beef or turkey with the oven door shut, alarming at your exact pull temperature.",
      pickThisIf: [
        { condition: "You want a dead-simple wired alarm with no phone app or Bluetooth drops", recommendation: "ThermoPro TP-17 Dual Probe" },
        { condition: "You monitor a main joint plus oven cavity temp over Wi-Fi", recommendation: "Inkbird IBBQ-4T" },
        { condition: "You want zero wires for rotisseries, air fryers or tight oven seals", recommendation: "MEATER Plus" },
      ],
      picks: [
        pick(
          "uk-thermopro-tp17",
          "Budget",
          "ThermoPro TP-17 Dual-Probe Digital Thermometer",
          "ThermoPro",
          "2 braided probes · backlit counter display",
          "£20-£26",
          "Tracks meat core temperature and oven air temperature at the same time on a clear magnetic counter display with zero app pairing or Wi-Fi fuss.",
          "Braided cables run past the oven door seal and keep you within earshot of the kitchen to hear the alarm.",
          [amazonProduct("UK", "B07477NMF4")],
        ),
        pick(
          "uk-inkbird-ibbq-4t",
          "Mid-Range",
          "Inkbird IBBQ-4T 4-Probe Wi-Fi Thermometer",
          "Inkbird",
          "4 colour probes · 2.4GHz Wi-Fi · USB rechargeable",
          "£65-£80",
          "Monitors up to four probes with live temperature graphs on your phone, ideal for Christmas dinner when turkey breast, thigh and oven shelf all need watching.",
          "Four wired probes add clutter for a small Sunday chicken, and the app interface is utilitarian.",
          [amazonProduct("UK", "B07XNTJKY4")],
        ),
        pick(
          "uk-meater-plus",
          "Splurge",
          "MEATER Plus 50m Wireless Smart Probe",
          "MEATER",
          "Cable-free · dual internal + ambient sensors",
          "£89-£99",
          "Zero wires to trap in the door, tracks both joint centre and ambient heat, and estimates carryover resting time automatically in the app.",
          "Keep the bamboo charger block right beside the cooker so heavy oven doors do not cut Bluetooth range, and the thicker shaft suits big joints better than thin fillets.",
          [amazonProduct("UK", "B07H8WTFHW")],
        ),
      ],
    },
    {
      id: "oven-thermometers",
      title: "Oven thermometers (fixing lying dials)",
      summary:
        "Most domestic UK ovens run 10°C to 25°C off their dial setting. Hang one on the middle shelf once and stop burning Yorkshires or undercooking beef.",
      pickThisIf: [
        { condition: "You want an inexpensive large dial you can read through the oven glass", recommendation: "Taylor Classic Large-Dial" },
        { condition: "You want bold °C and °F zones with a flat hook that sits steadily on wire shelves", recommendation: "OXO Good Grips Precision Analogue" },
        { condition: "You want a compact commercial stainless unit that tolerates 300°C heat", recommendation: "Rubbermaid Commercial Stainless" },
      ],
      picks: [
        pick(
          "uk-taylor-oven-thermometer",
          "Budget",
          "Taylor Classic Large-Dial Oven Thermometer",
          "Taylor",
          "7.5cm dial · 50°C-300°C · hang or stand",
          "£9-£13",
          "Wide 7.5cm face is easy to read through a steamed-up oven door without letting heat escape, and the stainless frame hangs or stands on any shelf.",
          "Glass face needs an occasional wipe after fatty roasts so grease does not cloud the markings.",
          [amazonProduct("UK", "B0000DJUYR")],
        ),
        pick(
          "uk-oxo-oven-thermometer",
          "Mid-Range",
          "OXO Good Grips Precision Analogue Oven Thermometer",
          "OXO",
          "Bold °C / °F markings · wide stable base",
          "£14-£18",
          "Crisp high-contrast dial with clearly marked °C increments and a sturdy clip hook that resists tipping when you slide heavy roasting tins past it.",
          "Costs a few pounds more than bare commercial dials for essentially the same bimetallic coil accuracy.",
          [amazonProduct("UK", "B074NJBN1S")],
        ),
        pick(
          "uk-rubbermaid-oven-thermometer",
          "Splurge",
          "Rubbermaid Commercial Stainless Oven Thermometer",
          "Rubbermaid Commercial",
          "NSF certified · 20°C-300°C · heavy stainless",
          "£16-£22",
          "Restaurant-grade stainless steel housing with a non-fogging lens that lives permanently in the oven for years without rusting or warping.",
          "Slightly smaller dial face than the Taylor, so it sits best near the front edge of the middle shelf.",
          [amazonProduct("UK", "B005KDEIZ0")],
        ),
      ],
    },
    {
      id: "roasting-tins",
      title: "Roasting tins & racks",
      summary:
        "Heavy-gauge metal resists warping at 220°C and moves straight to the hob for pan gravy. Always measure your UK oven width including handles first.",
      pickThisIf: [
        { condition: "You want an easy-clean carbon steel tin and rack for weekly Sunday chickens", recommendation: "MasterClass 40 x 28cm Tin & Rack" },
        { condition: "You want a family-sized stainless steel pan that deglazes cleanly on the hob", recommendation: "Judge 42 x 30cm Stainless Roaster" },
        { condition: "You want British-made tri-ply stainless steel that lasts a lifetime", recommendation: "Samuel Groves Tri-Ply 30cm Roaster" },
      ],
      picks: [
        pick(
          "uk-masterclass-roasting-tin",
          "Budget",
          "MasterClass Non-Stick Roasting Pan with Rack",
          "MasterClass",
          "40 x 28cm · 1mm carbon steel · PFAS-free",
          "£22-£28",
          "Heavy 1mm carbon steel resists twisting at high heat, includes a raised wire rack for crisp skin underneath, and washes clean in minutes.",
          "Non-stick coating should not go over high hob flame for deglazing gravy, and metal whisks will scratch the surface.",
          [amazonProduct("UK", "B000Y3GJJ4")],
        ),
        pick(
          "uk-judge-stainless-roaster",
          "Mid-Range",
          "Judge Large Stainless Steel Roasting Pan with Rack",
          "Judge",
          "42 x 30 x 6.5cm · 18/10 stainless · removable rack",
          "£35-£48",
          "Classic British Horwood stainless roaster big enough for a Christmas turkey or rib of beef, with a removable rack and dishwasher-safe finish.",
          "Check your oven width first: 42cm plus upright handles is a snug fit in compact 60cm UK built-in ovens.",
          [amazonProduct("UK", "B001C80UJU")],
        ),
        pick(
          "uk-samuel-groves-triply",
          "Splurge",
          "Samuel Groves Stainless Steel Tri-Ply 30cm Roaster",
          "Samuel Groves",
          "30 x 30cm · British-made tri-ply · induction safe",
          "£115-£145",
          "Made in Birmingham from heavy bonded tri-ply stainless steel that heats evenly on induction, gas or electric hobs for rich pan gravy with zero hot spots.",
          "Sold without a rack (pair it with a trivet of halved onions and carrots) and carries a serious buy-it-for-life price tag.",
          [shop("Harts of Stur", "https://www.hartsofstur.com/samuel-groves-stainless-steel-triply-30cm-roaster-stp1212rh.html")],
        ),
      ],
    },
    {
      id: "potato-trays-and-basting",
      title: "Crispy potato trays & basting tools",
      summary:
        "Shattering-crisp roast potatoes need a heavy flat tray that holds screaming-hot fat without buckling, plus a silicone brush or baster for glazing veg and poultry.",
      pickThisIf: [
        { condition: "You want a warp-resistant flat tray for duck-fat roasties and honey parsnips", recommendation: "MasterClass 39 x 27cm Baking Tray" },
        { condition: "You want a heat-safe brush for glazing carrots and buttering chicken skin", recommendation: "OXO Silicone Basting Brush" },
        { condition: "You want a scorching-hot enamel tin that also goes straight onto an induction hob", recommendation: "MasterClass Vitreous Enamel Tin" },
      ],
      picks: [
        pick(
          "uk-masterclass-baking-tray",
          "Budget",
          "MasterClass Heavy-Duty Carbon Steel Baking Tray",
          "MasterClass",
          "39 x 27 x 2cm · 1mm carbon steel",
          "£12-£16",
          "Low 2cm rim lets steam escape fast so parboiled potatoes crisp instead of steaming, and thick carbon steel stays flat in a 220°C oven.",
          "Keep temperatures under 220°C to protect the non-stick finish; avoid metal fish slices that gouge the coating.",
          [amazonProduct("UK", "B0001IX3KU")],
        ),
        pick(
          "uk-oxo-basting-brush",
          "Mid-Range",
          "OXO Good Grips Large Silicone Basting Brush",
          "OXO",
          "27cm · heat-safe to 315°C · dishwasher safe",
          "£14-£18",
          "Multi-layered silicone bristles hold glaze and melted butter without shedding hairs into the tin, and the angled head keeps bristles off the worktop.",
          "If you prefer drawing up deep pan juices for a big bird, pair it with a dedicated turkey baster instead.",
          [amazonProduct("UK", "B000HD7FJ4")],
        ),
        pick(
          "uk-masterclass-enamel-roaster",
          "Splurge",
          "MasterClass Vitreous Enamel Roasting Tin",
          "MasterClass",
          "1mm enamel steel · induction safe · scratch resistant",
          "£22-£30",
          "Old-school vitreous enamel shrugs off metal spatulas, ultra-hot goose fat and induction hobs, giving roast potatoes deep golden undersides.",
          "Harder to scrub than non-stick if sugar-glazed veg burns on; soak in hot soapy water right after serving.",
          [amazonProduct("UK", "B003JFW2U4")],
        ),
      ],
    },
    {
      id: "carving",
      title: "Carving knives & juice-groove boards",
      summary:
        "A long, slender blade glides across resting beef or turkey in one stroke without shredding, and a deep-channeled board stops juices flooding the worktop.",
      pickThisIf: [
        { condition: "You already have a sharp knife and just need to contain resting juices", recommendation: "OXO Good Grips Carving Board" },
        { condition: "You want razor-sharp Swiss steel with classic wood styling at a fair UK price", recommendation: "Victorinox Wood 20cm Carving Knife" },
        { condition: "You want forged German weight with hollow Granton dimples so slices drop cleanly", recommendation: "Wüsthof Classic 20cm Carving Knife" },
      ],
      picks: [
        pick(
          "uk-oxo-carving-board",
          "Budget",
          "OXO Good Grips Carving & Cutting Board",
          "OXO",
          "53 x 38cm · deep juice groove · dishwasher safe",
          "£28-£38",
          "Integrated perimeter channels and pour corners catch every spoonful of resting juice for the gravy jug, while non-slip edges keep the board anchored.",
          "Polypropylene marks under heavy chopping and looks functional rather than decorative on the dining table.",
          [amazonProduct("UK", "B000AAM0EY")],
        ),
        pick(
          "uk-victorinox-wood-carving",
          "Mid-Range",
          "Victorinox Wood 20cm Carving Knife",
          "Victorinox",
          "20cm Swiss stainless blade · maple wood handle",
          "£42-£55",
          "Feather-light, factory-sharp Swiss blade that slices roast lamb and chicken cleanly and looks smart enough to bring straight to the Sunday table.",
          "Hand-wash only because of the natural wood handle, and give the softer Swiss edge two quick passes on a honing steel before carving.",
          [amazonProduct("UK", "B07B6HXQ9F")],
        ),
        pick(
          "uk-wusthof-classic-20cm",
          "Splurge",
          "Wüsthof Classic 20cm Hollow-Edge Carving Knife",
          "Wüsthof",
          "20cm forged Solingen steel · hollow Granton edge",
          "£110-£135",
          "Full-tang forged German balance with scalloped hollows along the blade so thin slices of rare sirloin or turkey breast never stick.",
          "More than twice the price of the Victorinox for a heavier feel that comes down to personal preference.",
          [amazonProduct("UK", "B0001FAT7I")],
        ),
      ],
    },
    {
      id: "gravy-making",
      title: "Gravy making (fat separator & flat whisk)",
      summary:
        "Skimming oily drippings cleanly and whisking flour into every corner of a hot roasting tin are the two steps that turn pan juices into glossy Sunday gravy.",
      pickThisIf: [
        { condition: "Your gravy turns lumpy in the corners of the roasting tin", recommendation: "OXO Sauce & Gravy Coiled Whisk" },
        { condition: "You want lean, rich meat juices separated from floating fat in 30 seconds", recommendation: "OXO Good Gravy 1L Fat Separator" },
        { condition: "You want a buy-once German flat whisk that will not scratch non-stick tins", recommendation: "Rösle 22cm Silicone Flat Whisk" },
      ],
      picks: [
        pick(
          "uk-oxo-gravy-whisk",
          "Budget",
          "OXO Good Grips Sauce & Gravy Whisk",
          "OXO",
          "Angled flat coil · stainless steel",
          "£10-£14",
          "Angled coil reaches right into the square corners of a roasting tin so browned fond and flour blend smoothly with zero dry lumps.",
          "Bare stainless wire should stay out of non-stick tins; pick the silicone-coated Rösle if you whisk in non-stick pans.",
          [amazonProduct("UK", "B0817KZWLV")],
        ),
        pick(
          "uk-oxo-fat-separator-1l",
          "Mid-Range",
          "OXO Good Grips Good Gravy 1L Fat Separator",
          "OXO",
          "1L capacity · strainer lid · spout stopper",
          "£18-£24",
          "Strains out rosemary twigs and scorched bits as you pour, lets fat float clear in half a minute, and pours pure savoury stock from the bottom.",
          "Plastic jug can cloud slightly after years of dishwasher cycles; rinse hot immediately after lunch so grease never sets.",
          [amazonProduct("UK", "B0002YTGIQ")],
        ),
        pick(
          "uk-rosle-flat-whisk",
          "Splurge",
          "Rösle 22cm Stainless Steel & Silicone Flat Whisk",
          "Rösle",
          "22cm · 18/10 stainless + silicone wires",
          "£25-£34",
          "German-engineered flat loop sits flush against shallow pans, emulsifies pan gravy effortlessly and protects non-stick coatings from scratches.",
          "Costs more than double a basic whisk; mainly worth it if you regularly make pan sauces and roux gravies.",
          [amazonProduct("UK", "B001CBXAJO")],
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
    "Skip the aisle-by-aisle guesswork and grab a matched US kit. Every item links straight to its verified US product page.",
  bundles: [
    {
      id: "us-essential-roast-bundle",
      title: "Essential upgrade bundle",
      subtitle: "Three sub-$75 tools that fix dry turkey, inaccurate ovens and greasy pan gravy.",
      totalEstimate: "~$55-$70 total",
      items: [
        {
          id: "bundle-us-javelin",
          role: "Instant-read probe",
          name: "Lavatools Javelin Digital Instant-Read Thermometer",
          priceRange: "$25-$30",
          link: amazonProduct("US", "B00GRFHXVQ"),
        },
        {
          id: "bundle-us-rubbermaid-oven",
          role: "Oven cavity check",
          name: "Rubbermaid Commercial Stainless Oven Thermometer",
          priceRange: "$10-$14",
          link: amazonProduct("US", "B005KDEIZ0"),
        },
        {
          id: "bundle-us-oxo-fat-sep",
          role: "Clean pan gravy",
          name: "OXO Good Grips 4-Cup Fat Separator",
          priceRange: "$20-$26",
          link: amazonProduct("US", "B0002YTGIQ"),
        },
      ],
    },
    {
      id: "us-all-out-roast-bundle",
      title: "All-out holiday roast bundle",
      subtitle: "Serious Eats and Test Kitchen staples built for prime rib and Thanksgiving turkey.",
      totalEstimate: "~$395-$450 total",
      items: [
        {
          id: "bundle-us-thermapen-one",
          role: "1-second probe",
          name: "ThermoWorks Thermapen ONE",
          priceRange: "$99-$109",
          link: shop("ThermoWorks", "https://www.thermoworks.com/thermapen-one/"),
        },
        {
          id: "bundle-us-meater-plus",
          role: "Leave-in wireless probe",
          name: "MEATER Plus 165 ft Wireless Smart Probe",
          priceRange: "$95-$100",
          link: amazonProduct("US", "B07H8WTFHW"),
        },
        {
          id: "bundle-us-all-clad-roaster",
          role: "Roasting pan & rack",
          name: "All-Clad Stainless Steel 13 x 16 in Roaster with Rack",
          priceRange: "$150-$180",
          link: amazonProduct("US", "B0000DI4P6"),
        },
        {
          id: "bundle-us-victorinox-12",
          role: "12-inch slicing knife",
          name: "Victorinox Fibrox Pro 12-Inch Granton Slicing Knife",
          priceRange: "$50-$65",
          link: amazonProduct("US", "B0000CFDB9"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "instant-read-thermometers",
      title: "Instant-read thermometers",
      summary:
        "Check internal °F in seconds instead of guessing by minutes per pound.",
      toolLink: {
        text: "Want a backwards roast schedule before preheating?",
        href: "/roast-conductor/calculator",
        cta: "Open timing calculator",
      },
      pickThisIf: [
        { condition: "You want an accurate, splash-resistant Amazon US pick under $30", recommendation: "Lavatools Javelin" },
        { condition: "You want commercial ThermoWorks accuracy at half the Thermapen price", recommendation: "ThermoWorks ThermoPop 2" },
        { condition: "You want true 1-second readings and a 5-year warranty for prime rib and poultry", recommendation: "ThermoWorks Thermapen ONE" },
      ],
      picks: [
        pick(
          "us-lavatools-javelin",
          "Budget",
          "Lavatools Javelin Instant-Read Thermometer",
          "Lavatools",
          "3s reading · ±0.9°F · IP65 · magnetic back",
          "$25-$30",
          "Laboratory-calibrated Japanese sensor, 4,000-hour battery life and a crisp folding body that Serious Eats regularly recommends as the top budget thermometer.",
          "No display backlight, so grilling after dusk or peering into a dim oven is harder than on the ThermoPop 2.",
          [amazonProduct("US", "B00GRFHXVQ")],
        ),
        pick(
          "us-thermoworks-thermopop-2",
          "Mid-Range",
          "ThermoWorks ThermoPop 2",
          "ThermoWorks",
          "2-3s reading · ±1.0°F · 360° backlit screen",
          "$35-$42",
          "Big rotating backlit numbers, slim needle tip and commercial-grade reliability straight from ThermoWorks at less than half the cost of a Thermapen.",
          "Uses a loose plastic probe sheath instead of a folding hinge, which can wander off in a crowded kitchen drawer.",
          [shop("ThermoWorks", "https://www.thermoworks.com/thermopop-2/")],
        ),
        pick(
          "us-thermoworks-thermapen-one",
          "Splurge",
          "ThermoWorks Thermapen ONE",
          "ThermoWorks",
          "1s reading · ±0.5°F · IP67 · 5-year warranty",
          "$99-$109",
          "True 1-second thermocouple readout, motion-wake backlit display and NIST-traceable calibration. The undisputed gold standard across US test kitchens.",
          "Hard to justify if you only roast a bird twice a year; the ThermoPop 2 gives almost identical precision for under $45.",
          [shop("ThermoWorks", "https://www.thermoworks.com/thermapen-one/")],
        ),
      ],
    },
    {
      id: "leave-in-probes",
      title: "Leave-in & wireless oven probes",
      summary:
        "Leaves a probe inside the roast while the oven stays shut, sounding an alarm the moment you hit your pull temperature.",
      pickThisIf: [
        { condition: "You want an affordable 2-probe counter unit with zero phone apps", recommendation: "TempPro TP-17 Dual Probe" },
        { condition: "You want restaurant-tough high/low alarms for reverse-seared prime rib", recommendation: "ThermoWorks ChefAlarm" },
        { condition: "You want a completely wire-free probe for rotisserie, smoker or oven", recommendation: "MEATER Plus" },
      ],
      picks: [
        pick(
          "us-temppro-tp17",
          "Budget",
          "TempPro TP-17 Dual-Probe Leave-In Thermometer",
          "TempPro",
          "2 braided probes · backlit LCD · °F / °C",
          "$22-$28",
          "Monitors meat internal temperature and oven grate temperature simultaneously on a big magnetic stand without needing Bluetooth or a smartphone app.",
          "Wired probes drape past the oven gasket and the alarm stays on the countertop rather than buzzing your phone.",
          [amazonProduct("US", "B07477NMF4")],
        ),
        pick(
          "us-thermoworks-chefalarm",
          "Mid-Range",
          "ThermoWorks ChefAlarm",
          "ThermoWorks",
          "Pro-series braided probe · high/low alarms · built-in timer",
          "$69-$77",
          "Rock-solid commercial leave-in alarm with min/max tracking, loud adjustable volume and replaceable Pro-Series probes that survive 700°F oven heat.",
          "Still tethered to the oven by a cable, and has no phone app if you want to check temps from another room.",
          [shop("ThermoWorks", "https://www.thermoworks.com/chefalarm/")],
        ),
        pick(
          "us-meater-plus",
          "Splurge",
          "MEATER Plus 165 ft Wireless Smart Probe",
          "MEATER",
          "100% wire-free · internal + ambient sensors",
          "$95-$100",
          "No cords to snag when basting or carving, tracks internal and ambient oven temperatures together, and guides your rest time automatically.",
          "Leave the repeater block close to the oven door so insulated walls do not drop Bluetooth range, and note the thicker probe suits large roasts best.",
          [amazonProduct("US", "B07H8WTFHW")],
        ),
      ],
    },
    {
      id: "oven-thermometers",
      title: "Oven thermometers (fixing lying dials)",
      summary:
        "Home ovens frequently run 25°F to 50°F off their digital readout. Hang an analog dial on the center rack so your timing calculator matches real oven heat.",
      pickThisIf: [
        { condition: "You want the commercial-kitchen staple at a $10-$14 price", recommendation: "Rubbermaid Commercial Stainless" },
        { condition: "You want an oversized 3-inch dial easy to read through the oven window", recommendation: "Taylor 3-Inch Large Dial" },
        { condition: "You want bold high-contrast markings and a broad anti-tip clip", recommendation: "OXO Chef's Precision" },
      ],
      picks: [
        pick(
          "us-rubbermaid-oven-thermometer",
          "Budget",
          "Rubbermaid Commercial Stainless Oven Thermometer",
          "Rubbermaid Commercial",
          "100°F-600°F · NSF certified · hang or stand",
          "$10-$14",
          "Tough restaurant-grade stainless frame that handles 500°F+ roasts and pizza stones without blinking, backed by consistent accuracy.",
          "Compact face is slightly harder to read from across the kitchen than Taylor's 3-inch dial.",
          [amazonProduct("US", "B005KDEIZ0")],
        ),
        pick(
          "us-taylor-oven-thermometer",
          "Mid-Range",
          "Taylor Classic 3-Inch Large Dial Oven Thermometer",
          "Taylor",
          "3 in dial · 100°F-600°F · stainless housing",
          "$10-$15",
          "Extra-large 3-inch face with bold red pointer makes checking true rack temperature through the oven door effortless.",
          "Takes slightly more rack height than compact models; hang it near the front corner of your middle rack.",
          [amazonProduct("US", "B0000DJUYR")],
        ),
        pick(
          "us-oxo-oven-thermometer",
          "Splurge",
          "OXO Good Grips Chef's Precision Oven Thermometer",
          "OXO",
          "Wide flat clip · °F and °C scale",
          "$16-$20",
          "Clear contrast markings and a broad mounting hook that stays upright even when heavy sheet pans bump the rack.",
          "Costs a few dollars more than Rubbermaid for essentially the same mechanical accuracy.",
          [amazonProduct("US", "B074NJBN1S")],
        ),
      ],
    },
    {
      id: "roasting-tins",
      title: "Roasting pans & racks",
      summary:
        "Heavy-gauge metal browns drippings cleanly without warping at 450°F and bridges two stovetop burners for pan gravy.",
      pickThisIf: [
        { condition: "You want the versatile Serious Eats method for spatchcocked birds and weeknight roasts", recommendation: "Nordic Ware Prism Half Sheet + Grid" },
        { condition: "You want a full-size 16-inch stainless turkey roaster under $60", recommendation: "Cuisinart Chef's Classic 16 in Roaster" },
        { condition: "You want a buy-it-for-life stainless roaster built for holiday gravy making", recommendation: "All-Clad 13 x 16 in Stainless Roaster" },
      ],
      picks: [
        pick(
          "us-nordic-ware-prism-grid",
          "Budget",
          "Nordic Ware Prism Half Sheet with Oven-Safe Grid",
          "Nordic Ware",
          "18 x 13 in · US-made natural aluminum + wire grid",
          "$26-$34",
          "Low rim lets dry heat circulate around spatchcocked chicken or prime rib for crisp skin everywhere, and you will use the half sheet five nights a week.",
          "Not suited for stovetop deglazing or holding gallons of drippings under a 20 lb turkey; stick to a deep roaster for big holiday birds.",
          [amazonProduct("US", "B07BZX17ZM")],
        ),
        pick(
          "us-cuisinart-16in-roaster",
          "Mid-Range",
          "Cuisinart Chef's Classic 16-Inch Stainless Roasting Pan",
          "Cuisinart",
          "16 in · stainless steel · removable V-rack",
          "$45-$60",
          "Roomy 16-inch footprint fits a large Thanksgiving turkey, solid riveted handles feel secure with oven mitts, and stainless walls deglaze cleanly.",
          "Thinner walls than All-Clad mean you should watch the burner flame closely when reducing gravy so fond does not scorch.",
          [amazonProduct("US", "B003YLJZ6M")],
        ),
        pick(
          "us-all-clad-roaster",
          "Splurge",
          "All-Clad Stainless Steel 13 x 16 in Roaster with Rack",
          "All-Clad",
          "13 x 16 in · heavy polished stainless + non-stick V-rack",
          "$150-$180",
          "Heavy-gauge stainless steel with high walls that prevent splatter and sturdy upright handles built to haul a 20 lb roast safely from oven to stove.",
          "Expensive for a seasonal pan, heavy to lift when loaded, and tight to wash in a standard single-basin sink.",
          [amazonProduct("US", "B0000DI4P6")],
        ),
      ],
    },
    {
      id: "potato-trays-and-basting",
      title: "Crispy potato trays & basting tools",
      summary:
        "Uncoated commercial half sheets conduct fierce oven heat for shatteringly crisp roasted potatoes, while a good brush and baster keep poultry skin glossy.",
      pickThisIf: [
        { condition: "You want a drip-free brush for glazing root veg and buttering turkey skin", recommendation: "OXO Large Silicone Basting Brush" },
        { condition: "You want an angled, easy-clean baster for drawing pan juices from a deep roaster", recommendation: "OXO Turkey Baster with Brush" },
        { condition: "You want US-made uncoated aluminum pans for crispy potatoes, veg and resting meat", recommendation: "Nordic Ware 3-Piece Sheet Pan Set" },
      ],
      picks: [
        pick(
          "us-oxo-basting-brush",
          "Budget",
          "OXO Good Grips Large Silicone Basting Brush",
          "OXO",
          "10.8 in · heat-safe to 600°F · dishwasher safe",
          "$13-$16",
          "Layered center bristles hold thick herb butter and honey glazes cleanly, never shed hairs into your food, and go straight in the dishwasher.",
          "Cannot suction deep pan juices out of the bottom of a roaster; add a baster if you regularly baste whole birds.",
          [amazonProduct("US", "B000HD7FJ4")],
        ),
        pick(
          "us-oxo-turkey-baster",
          "Mid-Range",
          "OXO Good Grips Baster with Cleaning Brush",
          "OXO",
          "Heat-resistant Tritan · flat bulb · cleaning brush",
          "$18-$22",
          "Angled band on the bulb stops the baster rolling across the counter between uses, crack-resistant clear markings show exact ounces, and the included brush cleans the tube fast.",
          "A single-purpose holiday tool if you mostly roast beef, pork or spatchcocked chicken.",
          [amazonProduct("US", "B01NCP217S")],
        ),
        pick(
          "us-nordic-ware-3pc-sheets",
          "Splurge",
          "Nordic Ware Naturals 3-Piece Baker's Sheet Set",
          "Nordic Ware",
          "Half + jelly roll + quarter sheet · US natural aluminum",
          "$32-$42",
          "Bare heavy-gauge aluminum heats faster than dark non-stick pans, browning parboiled potatoes evenly while giving you dedicated trays for Brussels sprouts and carrots.",
          "Hand-wash only (dishwasher detergent dulls bare aluminum), and aluminum naturally patinas darker with heavy roasting.",
          [amazonProduct("US", "B079Q671Q5")],
        ),
      ],
    },
    {
      id: "carving",
      title: "Carving knives & juice-groove boards",
      summary:
        "A long Granton slicing blade glides through turkey breast or prime rib in one draw, and a deep juice groove keeps resting juices on the board instead of the floor.",
      pickThisIf: [
        { condition: "You already love your carving knife and need a big grooved board that goes in the dishwasher", recommendation: "OXO Carving & Cutting Board" },
        { condition: "You want the Test Kitchen #1 slicing blade with a non-slip grip for under $65", recommendation: "Victorinox Fibrox Pro 12 in Slicer" },
        { condition: "You want heirloom forged German balance for carving at the dining table", recommendation: "Wüsthof Classic 10 in Long Slicer" },
      ],
      picks: [
        pick(
          "us-oxo-carving-board",
          "Budget",
          "OXO Good Grips Carving & Cutting Board",
          "OXO",
          "15 x 21 in · deep juice groove · reversible",
          "$30-$38",
          "Generous 15 x 21 inch surface handles a whole turkey, deep drip channels catch every ounce of jus for gravy, and it fits straight into the dishwasher after poultry prep.",
          "White plastic shows knife scoring over time and is strictly utilitarian compared with an end-grain maple block.",
          [amazonProduct("US", "B000AAM0EY")],
        ),
        pick(
          "us-victorinox-fibrox-12",
          "Mid-Range",
          "Victorinox Fibrox Pro 12-Inch Granton Slicing Knife",
          "Victorinox",
          "12 in hollow-edge blade · textured Fibrox handle",
          "$50-$65",
          "The perennial America's Test Kitchen winner: ultra-sharp 12-inch Granton blade sails through brisket, prime rib and turkey without tearing, and the Fibrox grip never slips.",
          "Stamped plastic handle looks commercial rather than formal, and a 12-inch blade needs a deep drawer or magnetic strip to store.",
          [amazonProduct("US", "B0000CFDB9")],
        ),
        pick(
          "us-wusthof-classic-10",
          "Splurge",
          "Wüsthof Classic 10-Inch Long Slicing Knife",
          "Wüsthof",
          "10 in forged Solingen steel · full-tang triple-rivet",
          "$155-$185",
          "Classic forged German steel with reassuring heft and table-ready looks that will carve holiday roasts for decades.",
          "Nearly triple the price of the Victorinox Fibrox with minimal slicing advantage for occasional roasts.",
          [amazonProduct("US", "B0000DJYSM")],
        ),
      ],
    },
    {
      id: "gravy-making",
      title: "Gravy making (fat separator & flat whisk)",
      summary:
        "De-fat pan drippings cleanly in under a minute and whisk flour smoothly into the corners of a hot roasting pan with zero lumps.",
      pickThisIf: [
        { condition: "You want an affordable flat whisk built to scrape fond off stainless pans", recommendation: "OXO 10-Inch Flat Whisk" },
        { condition: "You want clear, rich pan jus separated cleanly from floating poultry fat", recommendation: "OXO 4-Cup Fat Separator" },
        { condition: "You want a German stainless-and-silicone flat whisk safe for non-stick pans too", recommendation: "Rösle 10.4-Inch Silicone Flat Whisk" },
      ],
      picks: [
        pick(
          "us-oxo-flat-whisk",
          "Budget",
          "OXO Good Grips 10-Inch Flat Whisk",
          "OXO",
          "10 in flat stainless wires · non-slip grip",
          "$12-$15",
          "Flat profile sweeps right across the floor and corners of shallow roasting pans, dissolving browned bits and flour smoothly into velvety gravy.",
          "Bare steel wires will scratch non-stick coatings; choose the silicone-wrapped Rösle if you make gravy in non-stick pans.",
          [amazonProduct("US", "B00004OCNT")],
        ),
        pick(
          "us-oxo-fat-separator-4cup",
          "Mid-Range",
          "OXO Good Grips 4-Cup Fat Separator",
          "OXO",
          "4-cup / 1 qt · strainer lid · spout plug",
          "$20-$26",
          "Built-in strainer catches herbs and bits as you pour from the roasting pan, while the bottom spout pours clean meat jus while leaving grease floating behind.",
          "Plastic body can pick up faint onion or garlic aromas over years; wash with hot soapy water right away.",
          [amazonProduct("US", "B0002YTGIQ")],
        ),
        pick(
          "us-rosle-flat-whisk",
          "Splurge",
          "Rösle 10.4-Inch Stainless Steel & Silicone Flat Whisk",
          "Rösle",
          "10.4 in · 18/10 stainless + heat-safe silicone",
          "$28-$36",
          "Heavy German handle balance with silicone-coated wires that scrape every millimetre of pan fond cleanly without scratching non-stick or enamel cookware.",
          "More than twice the price of OXO's steel flat whisk if you only ever deglaze bare stainless steel pans.",
          [amazonProduct("US", "B001CBXAJO")],
        ),
      ],
    },
  ],
};

const ukSupplies: RegionalCatalog = {
  currencyLabel: "UK (£)",
  unitNote: "Metric hook & needle mm sizes, 100g DK balls and UK yarn stockists.",
  bundlesHeading: "Complete temperature blanket starter bundles",
  bundlesIntro:
    "Whether you crochet or knit, grab a matched UK starter checklist. Every link goes straight to its exact product page.",
  bundles: [
    {
      id: "uk-crochet-starter-bundle",
      title: "Crochet starter bundle",
      subtitle: "Everything to cast on a 365-row UK DK blanket with comfortable tension from day one.",
      totalEstimate: "~£29-£39 + extra shades",
      items: [
        {
          id: "bundle-uk-crochet-yarn",
          role: "Starter colour pack",
          name: "Stylecraft Special DK 5-Ball Value Pack (5 x 100g)",
          priceRange: "£10-£12",
          link: shop("WoolBox", "https://www.woolbox.co.uk/stylecraft-special-dk-value-pack-5-x-100g-balls.html"),
        },
        {
          id: "bundle-uk-crochet-hook",
          role: "4.0mm DK hook",
          name: "Clover Amour 4.0mm Ergonomic Crochet Hook",
          priceRange: "£7-£9",
          link: amazonProduct("UK", "B01FRD0CAM"),
        },
        {
          id: "bundle-uk-crochet-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (Pack of 20)",
          priceRange: "£5-£8",
          link: amazonProduct("UK", "B0019KAEEC"),
        },
        {
          id: "bundle-uk-crochet-needles",
          role: "Weaving in ends",
          name: "Clover Chibi Darning Needle Set (3 sizes)",
          priceRange: "£7-£10",
          link: amazonProduct("UK", "B003W0QT9Q"),
        },
      ],
    },
    {
      id: "uk-knitting-starter-bundle",
      title: "Knitting starter bundle",
      subtitle: "Built around a 100cm fixed circular needle so 200+ blanket stitches rest safely in your lap.",
      totalEstimate: "~£78-£103 total",
      items: [
        {
          id: "bundle-uk-knit-yarn",
          role: "Rainbow blanket pack",
          name: "Yarnsmiths Create DK Rainbow Blanket Colour Pack",
          priceRange: "£30-£42",
          link: shop(
            "Wool Warehouse",
            "https://www.woolwarehouse.co.uk/packs/crocheted-with-honey-amy-perry-rainbow-sherbert-blanket-yarn-pack-yarnsmiths-create-dk",
          ),
        },
        {
          id: "bundle-uk-knit-circular",
          role: "100cm DK circular",
          name: "ChiaoGoo Red Lace 4.0mm Fixed Circular (100cm)",
          priceRange: "£11-£15",
          link: amazonProduct("UK", "B00QXK8BHK"),
        },
        {
          id: "bundle-uk-knit-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (Pack of 20)",
          priceRange: "£5-£8",
          link: amazonProduct("UK", "B0019KAEEC"),
        },
        {
          id: "bundle-uk-knit-blocking",
          role: "Finishing mats + pins",
          name: "KnitIQ Extra-Thick Grid Blocking Mats + 100 T-Pins",
          priceRange: "£32-£38",
          link: amazonProduct("UK", "B01FVI1IGK"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "colour-packs-and-bundles",
      title: "Colour packs & blanket yarn bundles",
      summary:
        "Save money per 100g ball and skip undertone guesswork with pre-curated multi-ball DK colour packs.",
      toolLink: {
        text: "Not sure how many balls per temperature band to order?",
        href: "/loop-year/planner",
        cta: "Open Palette Planner",
      },
      pickThisIf: [
        { condition: "You want to top up your busiest spring/autumn bands cheaply in 5-ball packs", recommendation: "Stylecraft Special DK 5-Ball Value Pack" },
        { condition: "You want 10 coordinated 100g balls ready to build a cohesive 10-band palette", recommendation: "Paintbox Yarns Simply DK 10-Ball Pack" },
        { condition: "You want a ready-made multi-shade rainbow blanket pack straight from Wool Warehouse", recommendation: "Yarnsmiths Create DK Rainbow Pack" },
      ],
      picks: [
        pick(
          "uk-stylecraft-5-ball-pack",
          "Budget",
          "Stylecraft Special DK 5-Ball Value Pack",
          "Stylecraft",
          "5 x 100g DK · 1,475m total · 100% acrylic",
          "£10-£12 per pack",
          "Lowest price per 100g ball for your high-frequency mild temperature bands (typically 10°C-18°C in the UK), with machine-washable durability.",
          "Five balls of a pack cover core bands, so you will still add single balls for freezing winter and heatwave peaks.",
          [shop("WoolBox", "https://www.woolbox.co.uk/stylecraft-special-dk-value-pack-5-x-100g-balls.html")],
        ),
        pick(
          "uk-paintbox-simply-dk-10-pack",
          "Mid-Range",
          "Paintbox Yarns Simply DK 10-Ball Value Pack",
          "Paintbox Yarns",
          "10 x 100g DK · 2,760m total · 60+ shades",
          "£21-£25 per pack",
          "Pick 10 distinct shades across Paintbox's colour-coordinated wall in one discounted bundle, enough yardage to kick off a full year's temperature chart.",
          "Exclusive to LoveCrafts, so mid-year top-ups mean paying postage unless you bundle extra balls up front.",
          [
            shop(
              "LoveCrafts",
              "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk-10-ball-value-pack",
            ),
          ],
        ),
        pick(
          "uk-yarnsmiths-rainbow-pack",
          "Splurge",
          "Yarnsmiths Create DK Rainbow Blanket Colour Pack",
          "Yarnsmiths",
          "Multi-shade DK blanket pack · 100g balls · 290m each",
          "£30-£42 per pack",
          "Pre-balanced full-spectrum DK palette packed in an organza bag by Wool Warehouse, saving hours of comparing screen swatches for cold-to-hot gradients.",
          "Pre-selected palette gives less control if you prefer muted coastal or monochrome shades instead of bright rainbow stripes.",
          [
            shop(
              "Wool Warehouse",
              "https://www.woolwarehouse.co.uk/packs/crocheted-with-honey-amy-perry-rainbow-sherbert-blanket-yarn-pack-yarnsmiths-create-dk",
            ),
          ],
        ),
      ],
    },
    {
      id: "individual-yarns",
      title: "Best 100-shade individual yarns",
      summary:
        "DK weight keeps a 365-row blanket light enough for the sofa, and 60 to 120+ shade lines make smooth 2°C-3°C bands easy to build.",
      toolLink: {
        text: "Test your 8 to 12 °C temperature bands before ordering single balls:",
        href: "/loop-year/planner",
        cta: "Preview bands in Palette Planner",
      },
      pickThisIf: [
        { condition: "You want the UK craft community's #1 temperature blanket yarn with 100+ shades", recommendation: "Stylecraft Special DK" },
        { condition: "You want a curated colour-wall look with soft drape and zero clashing undertones", recommendation: "Paintbox Yarns Simply DK" },
        { condition: "You want light 50g acrylic balls for fine 12-band colour shifts without leftovers", recommendation: "Hobbii Amigo" },
        { condition: "You want 100% washable wool warmth without paying £10+ per ball", recommendation: "DROPS Karisma Superwash Wool" },
      ],
      picks: [
        pick(
          "uk-stylecraft-special-dk",
          "Budget",
          "Stylecraft Special DK",
          "Stylecraft",
          "100g / 295m · DK · 100+ shades · acrylic",
          "£2.25-£2.50 / 100g",
          "The undisputed UK temperature blanket staple: over 100 reliable shades, generous 295m per ball, softens noticeably after its first wash, and stays easy to restock all year.",
          "Still 100% acrylic, so it can squeak on plastic hooks and lacks wool's natural breathability.",
          [
            shop("Wool Warehouse", "https://www.woolwarehouse.co.uk/yarn/stylecraft-special-dk-all-colours"),
            shop("LoveCrafts", "https://www.lovecrafts.com/en-gb/products/stylecraft-special-dk"),
          ],
        ),
        pick(
          "uk-paintbox-simply-dk",
          "Mid-Range",
          "Paintbox Yarns Simply DK",
          "Paintbox Yarns",
          "100g / 276m · DK · 60+ shades · acrylic",
          "£2.30-£2.75 / 100g",
          "Designed specifically around harmonious colour families (pastels, muted earth tones, brights), making polished palettes effortless for both knitters and crocheters.",
          "Slightly more prone to ply-splitting with sharp inline hooks than Stylecraft, and only sold online via LoveCrafts.",
          [shop("LoveCrafts", "https://www.lovecrafts.com/en-gb/products/paintbox-yarns-simply-dk")],
        ),
        pick(
          "uk-hobbii-amigo",
          "Mid-Range",
          "Hobbii Amigo",
          "Hobbii",
          "50g / 175m · DK · 50+ shades · HB acrylic",
          "£1.95-£2.40 / 50g",
          "50g balls are brilliant for extreme cold or heatwave bands where you only need 15 rows all year, and high-bulk acrylic feels springy and light.",
          "Shipping from Denmark takes a few extra days compared with next-day UK yarn shops.",
          [shop("Hobbii", "https://hobbii.co.uk/products/hp-1003946-amigo")],
        ),
        pick(
          "uk-drops-karisma",
          "Splurge",
          "DROPS Karisma Superwash Wool",
          "DROPS / Garnstudio",
          "50g / 100m · DK · 100% superwash wool",
          "£2.20-£2.60 / 50g",
          "Most affordable way to knit or crochet a genuine 100% washable wool blanket with crisp 4-ply stitch definition that blooms warmly after wet blocking.",
          "100m per 50g ball means more yarn joins over 365 rows, and superwash wool stretches if hung wet or tumble-dried.",
          [shop("Wool Warehouse", "https://www.woolwarehouse.co.uk/yarn/drops-karisma-all-colours")],
        ),
      ],
    },
    {
      id: "crochet-hooks",
      title: "Crochet hooks & sets",
      summary:
        "You will make tens of thousands of stitches over 365 days. For UK DK yarn, start with a 4.0mm or 4.5mm ergonomic hook before committing to a full set.",
      pickThisIf: [
        { condition: "You want a feather-light warm handle for a single 4.5mm blanket gauge", recommendation: "Prym Ergonomics 4.5mm Hook" },
        { condition: "You want r/crochet's #1 satin aluminium glide in exact 4.0mm DK gauge", recommendation: "Clover Amour 4.0mm Single Hook" },
        { condition: "You want every size from 2.25mm to 6.0mm covered for blankets and borders", recommendation: "Clover Amour 10-Hook Set" },
        { condition: "You crochet under evening lamps with dark winter yarn and want zero glare", recommendation: "Tulip Etimo Red 8-Hook Set" },
      ],
      picks: [
        pick(
          "uk-prym-ergo-45",
          "Budget",
          "Prym Ergonomics 4.5mm Crochet Hook",
          "Prym",
          "4.5mm metric · contoured synthetic shaft",
          "£5-£7",
          "Featherweight sculpted handle feels warm immediately in cold winter rooms and eases pinch tension on long linen-stitch rows.",
          "Plastic shaft can squeak slightly on dry acrylic yarns like Stylecraft; aluminium hooks glide faster.",
          [amazonProduct("UK", "B07HNLCD8W")],
        ),
        pick(
          "uk-clover-amour-4mm",
          "Budget",
          "Clover Amour 4.0mm Crochet Hook",
          "Clover",
          "4.0mm (UK 8 / US G) · brushed aluminium + elastomer grip",
          "£7-£9",
          "Buy the single workhorse DK blanket size first: brushed aluminium glides cleanly through acrylic and wool without snagging plies.",
          "Slightly shorter metal neck than inline hooks if you work tall treble clusters.",
          [amazonProduct("UK", "B01FRD0CAM")],
        ),
        pick(
          "uk-clover-amour-set",
          "Mid-Range",
          "Clover Amour 10-Size Crochet Hook Set",
          "Clover",
          "2.25mm to 6.0mm (10 hooks) · colour-coded grips",
          "£52-£64",
          "Covers every DK, aran and border gauge you will ever need, with soft elastomer grips that stay firmly bonded through years of blankets.",
          "No zip case included in the box; keep them in a project tote pouch.",
          [amazonProduct("UK", "B00B2CCA6W")],
        ),
        pick(
          "uk-tulip-etimo-red-set",
          "Splurge",
          "Tulip Etimo Red 8-Hook Set with Case",
          "Tulip",
          "1.8mm to 5.0mm (8 hooks) · matte red finish · zip case",
          "£85-£105",
          "Japanese-finished matte red tips cut lamp glare on dark navy and charcoal winter shades, with a slightly pointier head and included ruler, tapestry needles and clutch.",
          "Costs noticeably more than Clover Amour and caps out at 5.0mm, so chunky borders need a separate hook.",
          [amazonProduct("UK", "B084BPRM5P")],
        ),
      ],
    },
    {
      id: "knitting-needles",
      title: "Knitting needles & circular sets",
      summary:
        "Even when knitting a blanket flat back and forth, a 100cm circular cable is essential: it holds 200+ stitches in your lap so the blanket's weight never strains your wrists.",
      pickThisIf: [
        { condition: "You want an affordable, colour-coded 100cm aluminium needle for looser DK/aran drape", recommendation: "KnitPro Zing 5.0mm Fixed Circular (100cm)" },
        { condition: "You want r/knitting's gold-standard kink-free red cable in exact 4.0mm DK gauge", recommendation: "ChiaoGoo Red Lace 4.0mm Fixed Circular (100cm)" },
        { condition: "You want a buy-it-for-life stainless interchangeable kit for blankets and garments", recommendation: "ChiaoGoo TWIST Red Lace Complete Set" },
      ],
      picks: [
        pick(
          "uk-knitpro-zing-5mm",
          "Budget",
          "KnitPro Zing Fixed Circular Needle (5.0mm, 100cm)",
          "KnitPro",
          "5.0mm · 100cm cable · laser-etched aluminium",
          "£7.50-£9.50",
          "Featherweight aluminium tips with laser-printed metric sizes that never rub off mid-year, ideal for airy garter-stitch or aran-weight blankets.",
          "Nylon cord keeps more curl memory than ChiaoGoo's steel cable, and tips are slightly blunter for tight stitches.",
          [amazonProduct("UK", "B010FZYFG4")],
        ),
        pick(
          "uk-chiaogoo-red-lace-4mm",
          "Mid-Range",
          "ChiaoGoo Red Lace Fixed Circular (4.0mm, 100cm)",
          "ChiaoGoo",
          "4.0mm · 100cm memory-free steel cable · surgical stainless",
          "£11-£15",
          "The single best UK DK blanket needle: satin stainless steel tips, seamless joins and the famous red nylon-coated steel cable with zero memory coil.",
          "Pointy lace tips can poke your fingertip if you push stitches off the tip, and can split loosely plied yarns if you knit tightly.",
          [amazonProduct("UK", "B00QXK8BHK")],
        ),
        pick(
          "uk-chiaogoo-twist-complete",
          "Splurge",
          "ChiaoGoo TWIST Red Lace Complete Interchangeable Set",
          "ChiaoGoo",
          "2.75mm to 10.0mm (13 tip pairs) · red cables + case",
          "£150-£185",
          "Buy-once stainless steel interchangeable kit covering every blanket gauge, border rib and future jumper project, with rock-solid screw joins.",
          "Overkill if you only knit one blanket a year; a single fixed 100cm Red Lace needle gives you the exact same feel for £13.",
          [amazonProduct("UK", "B00PKT5WMC")],
        ),
      ],
    },
    {
      id: "blocking-and-finishing",
      title: "Blocking mats & T-pins",
      summary:
        "Blocking turns slightly wavy rows or curly granny squares into crisp, straight blanket edges once December's final stitch is bound off.",
      pickThisIf: [
        { condition: "You want simple interlocking foam mats for squaring motifs and narrow borders", recommendation: "KnitPro Lace Blocking Mats (9-Pack)" },
        { condition: "You want to pin long straight blanket edges in seconds instead of placing 100 single pins", recommendation: "Knitter's Pride Rainbow Knit Blockers" },
        { condition: "You want extra-thick grid mats, 100 rustproof T-pins and a storage bag in one box", recommendation: "KnitIQ Grid Blocking Mats + 100 T-Pins" },
      ],
      picks: [
        pick(
          "uk-knitpro-blocking-mats",
          "Budget",
          "KnitPro Lace Blocking Mats (Pack of 9)",
          "KnitPro",
          "9 interlocking 30 x 30cm tiles · carry bag",
          "£22-£28",
          "Lightweight EVA foam mats snap into squares or long blanket strips cleanly and store flat inside the zip carry case.",
          "No printed measurement grid and no pins included, so add T-pins or Knit Blockers separately.",
          [amazonProduct("UK", "B00FF1708E")],
        ),
        pick(
          "uk-knit-blockers-20",
          "Mid-Range",
          "Knitter's Pride Rainbow Knit Blockers (Pack of 20)",
          "Knitter's Pride",
          "20 comb blockers (4-pin & 8-pin) · stainless steel pins",
          "£24-£32",
          "Comb-style blocks anchor 8 stitches at once with even tension along long blanket borders, cutting pinning time in half with zero rust marks.",
          "Needs foam mats underneath to grip into, and rigid combs are less flexible than single T-pins on curved scalloped edges.",
          [amazonProduct("UK", "B07FMCWL6V")],
        ),
        pick(
          "uk-knitiq-blocking-mats",
          "Splurge",
          "KnitIQ Extra-Thick Grid Blocking Mats + 100 T-Pins",
          "KnitIQ",
          "9 thick 30 x 30cm grid mats · 100 stainless T-pins · bag",
          "£32-£38",
          "Printed centimetre and inch grids make squaring blanket corners foolproof, heat-resistant foam handles steam-blocking acrylic safely, and 100 T-pins are right in the box.",
          "For a full double-bed blanket you may eventually want a second pack of 9 mats to block the entire length at once.",
          [amazonProduct("UK", "B01FVI1IGK")],
        ),
      ],
    },
    {
      id: "tracking-and-storage",
      title: "Stitch markers, tapestry needles & storage",
      summary:
        "Keep month boundaries readable at a glance, weave in 730 colour-change tails without splitting yarn, and stop 10 active yarn balls tangling on the sofa.",
      pickThisIf: [
        { condition: "You want to tag the first row of every month so your blanket reads like a calendar", recommendation: "Clover Locking Stitch Markers" },
        { condition: "You want blunt-tip metal needles in a screw-top case that will not get lost in sofa cushions", recommendation: "Clover Chibi Darning Needle Set" },
        { condition: "You want one portable tote holding 10+ active shades with tangle-free feed grommets", recommendation: "Yarwo Canvas Project Tote Bag" },
        { condition: "You prefer a heavy wooden bowl beside your armchair for the day's working ball", recommendation: "Nagina Rosewood Yarn Bowl" },
      ],
      picks: [
        pick(
          "uk-clover-stitch-markers",
          "Budget",
          "Clover Locking Stitch Markers (Pack of 20)",
          "Clover",
          "20 locking clasps · snag-free plastic",
          "£5-£8",
          "Clip one into the start of each month (12 markers with 8 spares for stitch-count milestones). Unlike cheap brittle pins, Clover clasps stay springy all year.",
          "Slightly thicker than metal bulb pins, so they suit DK and aran blankets better than ultra-fine lace weight.",
          [amazonProduct("UK", "B0019KAEEC")],
        ),
        pick(
          "uk-clover-chibi-needles",
          "Mid-Range",
          "Clover Chibi Darning Needle Set (3 Sizes)",
          "Clover",
          "Sizes 13, 17, 20 · blunt steel tips · screw-top case",
          "£7-£10",
          "Large eyes thread DK yarn quickly and blunt steel tips slip cleanly between plies when weaving in ends, stored in a tidy screw-cap tube.",
          "Straight tips rather than bent tapestry tips; if you weave lots of tight amigurumi seams, bent tips feel slightly faster.",
          [amazonProduct("UK", "B003W0QT9Q")],
        ),
        pick(
          "uk-yarwo-project-tote",
          "Mid-Range",
          "Yarwo Canvas Knitting & Crochet Project Tote",
          "Yarwo",
          "Inner dividers · top yarn grommets · needle pockets",
          "£22-£28",
          "Built for multi-colour projects: internal dividers separate your active temperature shades, grommets feed yarn cleanly with the zip shut, and side pockets hold hooks and 100cm circulars.",
          "Canvas tote folds flat when empty, so it needs a few yarn balls inside to stand upright beside the sofa.",
          [amazonProduct("UK", "B08JZ4W5D7")],
        ),
        pick(
          "uk-nagina-rosewood-bowl",
          "Splurge",
          "Nagina International Handcrafted Rosewood Yarn Bowl",
          "Nagina International",
          "Hand-turned Sheesham rosewood · carved spiral guide",
          "£30-£42",
          "Hefty solid rosewood stays put when you tug yarn off a fresh 100g ball, keeping your current day's colour clean and off the carpet.",
          "Strictly optional (a project tote holds more colours at once), and hand-turned wood grain varies from piece to piece.",
          [amazonProduct("UK", "B06X99XWH9")],
        ),
      ],
    },
  ],
};

const usSupplies: RegionalCatalog = {
  currencyLabel: "US ($)",
  unitNote: "US hook letters (G/H), US needle sizes (6/8), worsted skeins and US stockists.",
  bundlesHeading: "Complete temperature blanket starter bundles",
  bundlesIntro:
    "Equal first-class starter kits for crocheters and knitters. Every link goes straight to its verified US product page.",
  bundles: [
    {
      id: "us-crochet-starter-bundle",
      title: "Crochet starter bundle",
      subtitle: "Worsted-weight US starter checklist with Size H / 5.0mm gauge and end-weaving essentials.",
      totalEstimate: "~$35-$49 + extra shades",
      items: [
        {
          id: "bundle-us-crochet-yarn",
          role: "Starter multi-pack",
          name: "Caron Simply Soft Worsted 3-Pack (3 x 6 oz)",
          priceRange: "$13-$18",
          link: amazonProduct("US", "B09VXKWD5J"),
        },
        {
          id: "bundle-us-crochet-hook",
          role: "Size H / 5.0mm hook",
          name: "Clover Amour Crochet Hook, Size H (5.0mm)",
          priceRange: "$8-$11",
          link: amazonProduct("US", "B008J140RQ"),
        },
        {
          id: "bundle-us-crochet-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (20-Pack)",
          priceRange: "$6-$9",
          link: amazonProduct("US", "B0019KAEEC"),
        },
        {
          id: "bundle-us-crochet-needles",
          role: "Weaving in ends",
          name: "Clover Chibi Darning Needle Set (3 sizes)",
          priceRange: "$8-$11",
          link: amazonProduct("US", "B003W0QT9Q"),
        },
      ],
    },
    {
      id: "us-knitting-starter-bundle",
      title: "Knitting starter bundle",
      subtitle: "Anchored by a 40-inch US 8 circular cable so 200+ stitches sit comfortably in your lap.",
      totalEstimate: "~$70-$91 + extra shades",
      items: [
        {
          id: "bundle-us-knit-yarn",
          role: "Starter multi-pack",
          name: "Caron Simply Soft Worsted 3-Pack (3 x 6 oz)",
          priceRange: "$13-$18",
          link: amazonProduct("US", "B076MNJ3B9"),
        },
        {
          id: "bundle-us-knit-circular",
          role: "40 in US 8 circular",
          name: "ChiaoGoo Red Lace 40-Inch Fixed Circular (US 8 / 5mm)",
          priceRange: "$13-$18",
          link: amazonProduct("US", "B00QXK8C2E"),
        },
        {
          id: "bundle-us-knit-markers",
          role: "Month markers",
          name: "Clover Locking Stitch Markers (20-Pack)",
          priceRange: "$6-$9",
          link: amazonProduct("US", "B0019KAEEC"),
        },
        {
          id: "bundle-us-knit-blocking",
          role: "Finishing mats + pins",
          name: "KnitIQ Grid Blocking Mats + 100 T-Pins (9-Pack)",
          priceRange: "$38-$46",
          link: amazonProduct("US", "B01FVI1IGK"),
        },
      ],
    },
  ],
  categories: [
    {
      id: "colour-packs-and-bundles",
      title: "Color packs & blanket yarn bundles",
      summary:
        "Save per skein on your high-frequency mild bands or grab a curated multi-shade pack before buying individual accent colors.",
      toolLink: {
        text: "Check how many skeins each °F band will use across the year:",
        href: "/loop-year/planner",
        cta: "Open Palette Planner",
      },
      pickThisIf: [
        { condition: "You want lustrous worsted 3-packs for your busiest spring/fall bands", recommendation: "Caron Simply Soft 3-Pack" },
        { condition: "You want 24 mini skeins to test temperature palettes or crochet granny motifs", recommendation: "Mira Handcrafts 24-Skein Pack" },
        { condition: "You want 10 full 3.5 oz balls in a lighter DK weight that stays sofa-friendly", recommendation: "Paintbox Simply DK 10-Ball Pack" },
      ],
      picks: [
        pick(
          "us-caron-simply-soft-3pack",
          "Budget",
          "Caron Simply Soft Worsted 3-Pack",
          "Caron",
          "3 x 6 oz (170g) · 945 yd total · #4 worsted",
          "$13-$18 per 3-pack",
          "Silky sheen, machine-washable drape and generous 315 yd per skein make 3-packs the smartest way to stock your core temperature bands.",
          "Splittier than tightly plied yarns if you work quickly with pointy metal tips, and a full worsted 365-row throw gets heavy fast.",
          [amazonProduct("US", "B09VXKWD5J")],
        ),
        pick(
          "us-mira-24-color-pack",
          "Mid-Range",
          "Mira Handcrafts 24-Skein Acrylic Color Pack",
          "Mira Handcrafts",
          "24 distinct shades · mini starter skeins",
          "$22-$28 per pack",
          "Instant 24-shade rainbow right out of the box for swatching temperature bands, crocheting mini granny-square blankets or testing color order.",
          "Mini skeins do not hold enough yardage for a full-size 365-row adult blanket; step up to full-size skeins for full-width rows.",
          [amazonProduct("US", "B017OULYD0")],
        ),
        pick(
          "us-paintbox-simply-dk-10pack",
          "Splurge",
          "Paintbox Yarns Simply DK 10-Ball Value Pack",
          "Paintbox Yarns",
          "10 x 3.5 oz (100g) · 3,020 yd total · #3 DK",
          "$28-$34 per pack",
          "Light #3 DK weight keeps a 365-row blanket much lighter than US worsted yarn, and LoveCrafts lets you pick 10 coordinated shades in one value pack.",
          "Ships online only via LoveCrafts US, so order a spare ball of your two most common bands up front.",
          [
            shop(
              "LoveCrafts",
              "https://www.lovecrafts.com/en-us/p/paintbox-yarns-simply-dk-10-ball-value-pack",
            ),
          ],
        ),
      ],
    },
    {
      id: "individual-yarns",
      title: "Best 100-shade individual yarns",
      summary:
        "Choose a line with deep color cards and reliable US restocks so you are never stuck hunting a discontinued shade in September.",
      toolLink: {
        text: "Balance your 8 to 12 °F ranges on a sample 30-day strip first:",
        href: "/loop-year/planner",
        cta: "Preview bands in Palette Planner",
      },
      pickThisIf: [
        { condition: "You want an easy-care, tightly plied classic worsted yarn at a budget price", recommendation: "Lion Brand Vanna's Choice" },
        { condition: "You want rich, heathered National Park tones that look elevated on a sofa", recommendation: "Lion Brand Heartland" },
        { condition: "You live in a hot climate and want breathable, crisp 100% cotton", recommendation: "Lion Brand 24/7 Cotton" },
        { condition: "You want 100% washable wool with 100+ shades for an heirloom blanket", recommendation: "Cascade 220 Superwash" },
      ],
      picks: [
        pick(
          "us-lion-vannas-choice",
          "Budget",
          "Lion Brand Vanna's Choice",
          "Lion Brand",
          "3.5 oz / 170 yd · #4 worsted · acrylic",
          "$4-$5.50 / skein",
          "Classic r/temperatureblanket workhorse with sturdy stitch definition, easy machine washing and consistent thickness across solids.",
          "Noticeably firmer hand than Heartland or Caron Simply Soft until it has been washed a couple of times.",
          [amazonProduct("US", "B003D7YODQ")],
        ),
        pick(
          "us-lion-heartland",
          "Mid-Range",
          "Lion Brand Heartland Worsted",
          "Lion Brand",
          "5 oz / 251 yd · #4 worsted · heathered acrylic",
          "$6-$8 / skein",
          "Inspired by US National Parks, Heartland's subtle heathered shades make temperature stripes look cohesive and woodsy instead of harsh primary stripes.",
          "Smaller color count (~35 shades) than solid lines like Cascade 220, so ultra-granular 12-band palettes take careful planning.",
          [amazonProduct("US", "B00D0KVK0G")],
        ),
        pick(
          "us-lion-247-cotton",
          "Mid-Range",
          "Lion Brand 24/7 Cotton",
          "Lion Brand",
          "3.5 oz / 186 yd · #4 worsted · 100% mercerized cotton",
          "$5-$6.50 / skein",
          "Zero-fuzz chainette-style mercerized cotton with 37 crisp shades, ideal for southern US summers or wool-sensitive skin.",
          "A full 365-row cotton throw turns heavy and inelastic; works best for linen stitch, granny squares or lap blankets.",
          [amazonProduct("US", "B017T97A02")],
        ),
        pick(
          "us-cascade-220-superwash",
          "Splurge",
          "Cascade 220 Superwash",
          "Cascade Yarns",
          "3.5 oz / 220 yd · light worsted / DK · 100% superwash wool",
          "$11-$13.50 / skein",
          "r/knitting and r/YarnAddicts' gold standard for washable wool: over 100 shades, springy stitch bounce and durable machine-washable wear.",
          "Full blanket yardage easily tops $150+, and superwash wool relaxes noticeably if washed warm or hung wet.",
          [shop("WEBS (Yarn.com)", "https://www.yarn.com/products/cascade-yarns-220-superwash")],
        ),
      ],
    },
    {
      id: "crochet-hooks",
      title: "Crochet hooks & sets",
      summary:
        "Start with a single Size H (5.0mm) hook for worsted yarn or Size G (4.0mm) for DK before investing in a full set.",
      pickThisIf: [
        { condition: "You just need the #1 worsted-weight blanket size to test your swatch", recommendation: "Clover Amour Size H (5.0mm)" },
        { condition: "You want every size from B (2.25mm) through J (6.0mm) for blankets and borders", recommendation: "Clover Amour 10-Size Set" },
        { condition: "You crochet at night with dark yarns and want zero metallic glare plus a zip case", recommendation: "Tulip Etimo Red 8-Hook Set" },
      ],
      picks: [
        pick(
          "us-clover-amour-h",
          "Budget",
          "Clover Amour Crochet Hook, Size H (5.0mm)",
          "Clover",
          "US H / 5.0mm · brushed aluminum + elastomer grip",
          "$8-$11",
          "Buy the single worsted blanket gauge first: satin-smooth aluminum glides cleanly through Heartland and Vanna's Choice without wrist fatigue.",
          "If you switch to #3 DK yarn like Paintbox, you will want a Size G (4.0mm) hook too.",
          [amazonProduct("US", "B008J140RQ")],
        ),
        pick(
          "us-clover-amour-set",
          "Mid-Range",
          "Clover Amour Crochet Hook Set (10 Sizes, B-J)",
          "Clover",
          "US B (2.25mm) to J (6.0mm) · 10 color-coded hooks",
          "$48-$65",
          "r/crochet's perennial favorite set covering every DK, worsted and ribbed border gauge, with soft cushioned handles that stay put for years.",
          "Does not include a zippered pouch; store them in your project tote pocket.",
          [amazonProduct("US", "B00B2CCA6W")],
        ),
        pick(
          "us-tulip-etimo-red-set",
          "Splurge",
          "Tulip Etimo Red 8-Hook Set with Case",
          "Tulip",
          "1.8mm to 5.0mm (US H) · matte red finish · case",
          "$95-$120",
          "Non-reflective matte red shafts cut lamp glare against dark winter stripes, with a sleeker hook head, tapestry needles, ruler and clutch case.",
          "Tops out at US H (5.0mm), so bulky stitches or loose worsted gauges need an extra I or J hook.",
          [amazonProduct("US", "B084BPRM5P")],
        ),
      ],
    },
    {
      id: "knitting-needles",
      title: "Knitting needles & circular sets",
      summary:
        "Even when knitting flat back and forth, a 40-inch (100cm) circular needle is essential for wide 365-row blankets: the cable holds the weight in your lap instead of your wrists.",
      pickThisIf: [
        { condition: "You want an affordable 40-inch aluminum circular in US 8 worsted gauge", recommendation: "KnitPro Zing 40 in Fixed Circular (US 8)" },
        { condition: "You want zero-memory red steel cables and razor-smooth joins for under $20", recommendation: "ChiaoGoo Red Lace 40 in Fixed Circular (US 8)" },
        { condition: "You want a buy-it-for-life stainless interchangeable set from US 2 to US 15", recommendation: "ChiaoGoo TWIST Red Lace Complete Set" },
      ],
      picks: [
        pick(
          "us-knitpro-zing-us8",
          "Budget",
          "KnitPro Zing 40-Inch Fixed Circular (US 8 / 5mm)",
          "KnitPro",
          "US 8 (5.0mm) · 40 in cable · laser-printed aluminum",
          "$10-$14",
          "Lightweight, color-coded aluminum with laser-etched sizes that never wear off mid-blanket, at a wallet-friendly entry price.",
          "Standard nylon cable keeps more coil memory than ChiaoGoo's steel cord.",
          [amazonProduct("US", "B010FZYFG4")],
        ),
        pick(
          "us-chiaogoo-red-lace-us8",
          "Mid-Range",
          "ChiaoGoo Red Lace 40-Inch Fixed Circular (US 8 / 5mm)",
          "ChiaoGoo",
          "US 8 (5.0mm) · 40 in steel cable · surgical stainless",
          "$13-$18",
          "r/knitting's gold standard without buying a full set: surgical stainless tips, flush joins and a kink-free red cable that handles 250+ stitches effortlessly.",
          "Sharp lace tips can split splitty yarns like Caron Simply Soft if you knit tightly.",
          [amazonProduct("US", "B00QXK8C2E")],
        ),
        pick(
          "us-chiaogoo-twist-complete",
          "Splurge",
          "ChiaoGoo TWIST Red Lace Complete Interchangeable Set",
          "ChiaoGoo",
          "US 2 to US 15 (2.75-10mm) · 13 tip pairs + cables",
          "$165-$205",
          "Lifetime stainless interchangeable kit covering every blanket, shawl and sweater gauge with the same zero-memory red cables and zip organizer.",
          "Unnecessary if you only knit one blanket a year; a single fixed 40-inch Red Lace needle gives you the same glide for $16.",
          [amazonProduct("US", "B00PKT5WMC")],
        ),
      ],
    },
    {
      id: "blocking-and-finishing",
      title: "Blocking mats & T-pins",
      summary:
        "Even acrylic and superwash wool blankets look twice as polished after a gentle steam or wet block to square up 365 rows of edges.",
      pickThisIf: [
        { condition: "You want simple interlocking 12 x 12 in mats on a budget", recommendation: "KnitPro Lace Blocking Mats (9-Pack)" },
        { condition: "You want comb blockers that anchor straight blanket sides in half the time", recommendation: "Knitter's Pride Rainbow Knit Blockers" },
        { condition: "You want extra-thick grid mats, 100 T-pins and a storage bag in one kit", recommendation: "KnitIQ Grid Blocking Mats + 100 T-Pins" },
      ],
      picks: [
        pick(
          "us-knitpro-blocking-mats",
          "Budget",
          "KnitPro Lace Blocking Mats (Pack of 9)",
          "KnitPro",
          "9 interlocking 12 x 12 in mats · carry bag",
          "$26-$34",
          "Dense interlocking EVA tiles configure into long strips for scarves and blanket panels and zip away cleanly between projects.",
          "No printed measurement lines and no pins in the box, so pair them with T-pins or Knit Blockers.",
          [amazonProduct("US", "B00FF1708E")],
        ),
        pick(
          "us-knit-blockers-20",
          "Mid-Range",
          "Knitter's Pride Rainbow Knit Blockers (20-Pack)",
          "Knitter's Pride",
          "20 multi-pin combs · rustproof stainless pins",
          "$26-$34",
          "4-pin and 8-pin combs lock long straight blanket borders evenly in seconds without finger-pinching dozens of individual T-pins.",
          "Requires foam mats underneath and is less nimble around tight scalloped corners than single T-pins.",
          [amazonProduct("US", "B07FMCWL6V")],
        ),
        pick(
          "us-knitiq-blocking-mats",
          "Splurge",
          "KnitIQ Extra-Thick Grid Blocking Mats + 100 T-Pins",
          "KnitIQ",
          "9 thick 12 x 12 in grid mats · 100 T-pins · carry bag",
          "$38-$46",
          "Accurate 1-inch printed grids make squaring granny squares and straight blanket edges simple, with heat-safe foam for steam-blocking acrylic and 100 stainless T-pins included.",
          "Full queen-sized blankets usually need two 9-packs if you want to pin the whole piece flat at once.",
          [amazonProduct("US", "B01FVI1IGK")],
        ),
      ],
    },
    {
      id: "tracking-and-storage",
      title: "Stitch markers, tapestry needles & storage",
      summary:
        "Mark every month change, weave in hundreds of ends cleanly and keep your active temperature shades sorted between daily rows.",
      pickThisIf: [
        { condition: "You want snag-free clasps to mark the 1st of every month in your blanket", recommendation: "Clover Locking Stitch Markers" },
        { condition: "You want blunt steel darning needles in a screw-top case for weaving in tails", recommendation: "Clover Chibi Darning Needle Set" },
        { condition: "You want a structured tote holding 8-10 active skeins with anti-tangle grommets", recommendation: "Teamoy Yarn Storage Organizer Tote" },
        { condition: "You want a weighted wooden yarn bowl next to your favorite chair", recommendation: "Furls Handmade Wooden Yarn Bowl" },
      ],
      picks: [
        pick(
          "us-clover-stitch-markers",
          "Budget",
          "Clover Locking Stitch Markers (20-Pack)",
          "Clover",
          "20 locking clasps · snag-free resin",
          "$6-$9",
          "Clip one into the first stitch of every month so you can read your year at a glance; Clover clasps stay springy instead of snapping mid-year.",
          "Too chunky for lace-weight yarn, though ideal for DK and worsted temperature blankets.",
          [amazonProduct("US", "B0019KAEEC")],
        ),
        pick(
          "us-clover-chibi-needles",
          "Mid-Range",
          "Clover Chibi Darning Needle Set (3 Sizes)",
          "Clover",
          "Sizes 13, 17, 20 · blunt steel tips · screw-top case",
          "$8-$11",
          "Wide eyes thread worsted yarn fast and blunt tips weave cleanly through stitches without splitting plies, tucked inside a travel-safe tube.",
          "Straight shafts rather than bent tapestry tips, which some crocheters prefer for tight joins.",
          [amazonProduct("US", "B003W0QT9Q")],
        ),
        pick(
          "us-teamoy-knitting-tote",
          "Mid-Range",
          "Teamoy Yarn Storage & Project Organizer Tote",
          "Teamoy",
          "Sewn skein dividers · top grommets · hook & needle pockets",
          "$24-$32",
          "Dedicated internal compartments keep active temperature skeins separated while top grommets let you stitch straight from the zipped bag away from pets.",
          "A full 365-row worsted blanket will outgrow the tote by autumn; use it for active skeins and tools rather than the whole finished throw.",
          [amazonProduct("US", "B073ZCQLN8")],
        ),
        pick(
          "us-furls-wooden-bowl",
          "Splurge",
          "Furls Handmade Wooden Yarn Bowl",
          "Furls",
          "6 x 6 x 2.75 in · sanded hardwood · spiral slot",
          "$35-$48",
          "Smoothly sanded artisan hardwood with enough weight to anchor a center-pull cake or skein without tipping across the side table.",
          "Holds one active ball at a time, so a divided tote bag is more practical when rotating through 10+ colors daily.",
          [amazonProduct("US", "B075VC8675")],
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
    "UK and US temperature blanket yarn colour packs, 100-shade lines, ergonomic crochet hooks, 100cm circular needles and blocking tools with honest trade-offs.",
  calloutCta: "Browse yarn & supplies",
  description:
    "UK and US shopping guide for temperature blanket yarn colour packs, 100-shade yarns, crochet hooks, circular knitting needles, blocking mats and storage.",
  intro:
    "A 365-row temperature blanket asks a lot from your yarn and tools, whether you crochet or knit. Switch between UK and US below for local brands, metric or US hook and needle sizes, starter bundles and direct product links with honest trade-offs.",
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
    "UK and US meat thermometers, leave-in probes, oven dials, heavy roasting tins, potato trays, carving knives and gravy tools with honest trade-offs.",
  calloutCta: "Browse kitchen kit",
  description:
    "UK and US shopping guide for instant-read thermometers, leave-in oven probes, oven dials, roasting tins and racks, potato trays, carving knives and gravy tools.",
  intro:
    "Roast Conductor handles the backwards timetable, while accurate internal temperatures and steady oven heat handle the rest. Switch between UK and US below for local brands, metric or imperial pan sizes, starter bundles and direct product links.",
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

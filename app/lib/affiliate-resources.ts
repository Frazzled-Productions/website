type Market = "UK" | "US";
type YarnShop = "LoveCrafts" | "Hobbii";
type Shop = Market | YarnShop;

type PriceTier = "Budget" | "Mid-Range" | "Splurge";

// Add approved Associates tracking IDs by marketplace. Configure OneLink and
// link the stores in Associates Central separately before relying on localisation.
const amazonTags: Partial<Record<Market, string>> = {
  UK: "frazzledltd-21",
  US: "frazzledltd-20",
};

// Add each network's approved tracking ID and deep-link builder here together.
// Do not guess query parameters or include network credentials in public URLs.
const partners: Partial<Record<YarnShop, { id: string; link: (url: string, id: string) => string }>> = {};

type Destination = { shop: Shop; label: string; href: string; paid: boolean };

type KitPick = {
  id: string;
  tier: PriceTier;
  name: string;
  brand: string;
  priceRange: string;
  whyGetIt: string;
  whySkipIt: string;
  links: Destination[];
};

type KitCategory = {
  id: string;
  title: string;
  summary: string;
  picks: KitPick[];
};

export type Kit = {
  app: "roast-conductor" | "loop-year";
  path: "/roast-conductor/kit" | "/loop-year/supplies";
  pillClass: "rc-pill" | "ly-pill";
  title: string;
  navLabel: string;
  calloutHeading: string;
  calloutSummary: string;
  calloutCta: string;
  description: string;
  intro: string;
  categories: KitCategory[];
};

function yarn(shop: YarnShop, url: string): Destination {
  const partner = partners[shop];
  return { shop, label: shop, href: partner ? partner.link(url, partner.id) : url, paid: !!partner };
}

export function searches(query: string, tags = amazonTags): Destination[] {
  return (["UK", "US"] as const).map((shop) => {
    const url = new URL(shop === "UK" ? "https://www.amazon.co.uk/s" : "https://www.amazon.com/s");
    url.searchParams.set("k", query);
    const tag = tags[shop];
    if (tag) url.searchParams.set("tag", tag);
    return { shop, label: "Amazon " + shop, href: url.href, paid: !!tag };
  });
}

function amazonPick(
  id: string,
  tier: PriceTier,
  name: string,
  brand: string,
  priceRange: string,
  whyGetIt: string,
  whySkipIt: string,
  query: string,
  extraLinks: Destination[] = [],
): KitPick {
  return {
    id,
    tier,
    name,
    brand,
    priceRange,
    whyGetIt,
    whySkipIt,
    links: [...extraLinks, ...searches(query)],
  };
}

export const supplies: Kit = {
  app: "loop-year",
  path: "/loop-year/supplies",
  pillClass: "ly-pill",
  title: "Loop Year Supplies & Yarn Kit",
  navLabel: "Yarn & supplies",
  calloutHeading: "Curated yarn & supplies kit",
  calloutSummary:
    "Community-tested temperature blanket yarns, ergonomic crochet hooks, circular needles and blocking tools sorted by budget, with honest pros and trade-offs.",
  calloutCta: "Browse yarn & supplies",
  description:
    "Community-recommended temperature blanket yarns, crochet hooks, knitting needles and blocking tools, organised by price tier with honest pros and caveats.",
  intro:
    "A year-long temperature blanket means 365 rows, 8 to 12 distinct shades, and thousands of stitches. These picks come from what makers on r/temperatureblanket, r/crochet, r/knitting and r/YarnAddicts actually finish blankets with, split into Budget, Mid-Range and Splurge tiers with real trade-offs for each.",
  categories: [
    {
      id: "everyday-yarns",
      title: "Everyday temperature blanket yarns (acrylic)",
      summary:
        "DK weight keeps a 365-row blanket from turning unbearably heavy, and big shade cards make smooth cold-to-hot gradients easy to build without hunting across brands.",
      picks: [
        amazonPick(
          "stylecraft-special-dk",
          "Budget",
          "Stylecraft Special DK",
          "Stylecraft",
          "£2.25-£2.50 / $3-$4.50 per 100g ball",
          "The #1 temperature blanket yarn in UK craft groups and across r/temperatureblanket. With 100+ shades in a light DK weight (295m per 100g), grading subtle 2-3 degree bands is painless, it softens noticeably after a wash, and a full year's yardage stays affordable.",
          "It is still 100% acrylic: it can squeak on plastic hooks, lacks wool's natural breathability, and high-friction sofa blankets can pill slightly over a few years.",
          "Stylecraft Special DK yarn",
          [yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns")],
        ),
        {
          id: "paintbox-simply-dk",
          tier: "Mid-Range",
          name: "Paintbox Yarns Simply DK",
          brand: "Paintbox Yarns",
          priceRange: "£2.20-£2.60 / $2.50-$3.50 per 100g ball",
          whyGetIt:
            "Designed around an organised 60+ shade colour wall, so picking cohesive dusty, coastal or retro palettes without clashing undertones is straightforward. Consistent thickness and soft drape across shades.",
          whySkipIt:
            "Exclusive to LoveCrafts, so you cannot dash into a local yarn shop if you run out of one shade in August, and some crocheters notice slight ply-splitting with sharp hooks.",
          links: [yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns")],
        },
        amazonPick(
          "scheepjes-colour-crafter",
          "Splurge",
          "Scheepjes Colour Crafter",
          "Scheepjes",
          "£2.50-£3 / $4-$5.50 per 100g ball",
          "Premium anti-pilling DK acrylic with 90+ shades, silky drape and crisp stitch definition. Often recommended on r/crochet as the step-up from Stylecraft when you want easy machine-washing with a smoother finish.",
          "Costs more per ball (especially shipped to the US), and makers who want natural animal or plant fibres will still feel the synthetic hand.",
          "Scheepjes Colour Crafter DK yarn",
          [yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns")],
        ),
      ],
    },
    {
      id: "wool-and-natural-yarns",
      title: "Washable wool & natural-fibre yarns",
      summary:
        "Natural warmth, stitch definition and drape without hand-washing a full-sized blanket. Always wash and dry a swatch first: superwash wool stretches if mistreated, and cotton gets heavy fast.",
      picks: [
        amazonPick(
          "drops-karisma",
          "Budget",
          "DROPS Karisma (Superwash Wool)",
          "DROPS / Garnstudio",
          "£2-£2.30 / $2.50-$3.25 per 50g ball",
          "One of the most affordable ways to make a 100% wool temperature blanket. Four-ply DK/sport construction gives tidy stitch definition and blooms softly after wet blocking.",
          "50g balls (100m) mean twice as many ends to weave in as 100g skeins, it feels slightly rustic straight off the ball, and superwash wool stretches out of shape if tumbled or hung wet.",
          "DROPS Karisma superwash wool yarn",
        ),
        {
          id: "hobbii-friends-cotton-8-8",
          tier: "Budget",
          name: "Hobbii Friends Cotton 8/8",
          brand: "Hobbii",
          priceRange: "£2-£2.50 / $2.50-$3.25 per 50g ball",
          whyGetIt:
            "Great wool-free, plastic-free pick for warmer climates or sensitive skin. Hobbii's unified Friends colour numbering spans 100+ shades so matching cool and warm gradients is easy.",
          whySkipIt:
            "A full 365-row 100% cotton blanket ends up noticeably heavy and inelastic; better suited to granny squares, hexagons or linen-stitch throws than oversized solid rows.",
          links: [yarn("Hobbii", "https://hobbii.co.uk/collections/yarn")],
        },
        amazonPick(
          "cascade-220-superwash",
          "Mid-Range",
          "Cascade 220 Superwash",
          "Cascade Yarns",
          "£8.50-£10.50 / $11-$13.50 per 100g skein",
          "The r/knitting and r/YarnAddicts gold standard for durable washable wool. Huge colour range, bouncy wool feel, crisp cable and moss-stitch definition, and gentle machine washability.",
          "A full blanket easily tops £100/$130 in yarn alone, and worsted-weight wool builds a thick, very warm blanket that can outgrow a sofa if you do not swatch your row count.",
          "Cascade 220 Superwash wool yarn",
          [yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns")],
        ),
        amazonPick(
          "malabrigo-rios",
          "Splurge",
          "Malabrigo Rios (Superwash Merino)",
          "Malabrigo",
          "£14-£17 / $15-$19 per 100g skein",
          "Cloud-soft, kettle-dyed 4-ply superwash merino that turns a temperature blanket into a genuine heirloom. Unmatched softness next to skin and deep tonal richness.",
          "Expect £200-$300+ for a full year's yardage, and hand-dyed tonal variations within each skein can soften sharp colour boundaries if you prefer crisp graphic stripes.",
          "Malabrigo Rios superwash merino yarn",
          [yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns")],
        ),
      ],
    },
    {
      id: "crochet-hooks",
      title: "Ergonomic crochet hooks",
      summary:
        "You will make tens of thousands of stitches over the year. Buy the single size your swatch needs first before committing to a full set.",
      picks: [
        amazonPick(
          "prym-ergonomics-hooks",
          "Budget",
          "Prym Ergonomics Crochet Hooks",
          "Prym",
          "£4-£7 single / £20-£30 set ($5-$9 / $25-$35)",
          "Feather-light sculpted synthetic shaft that feels warm immediately in cold hands, with a contoured handle many makers like for easing wrist fatigue.",
          "Plastic shafts can squeak or drag slightly on dry acrylic yarns like Stylecraft, and the longer handle profile can feel awkward with a tight knife grip.",
          "Prym Ergonomics crochet hook",
        ),
        amazonPick(
          "clover-amour-hooks",
          "Mid-Range",
          "Clover Amour Crochet Hooks",
          "Clover",
          "£7-£10 single / £55-£65 set ($8-$11 / $85-$95)",
          "r/crochet's undisputed cult favourite. Satin-finish brushed aluminium glides through yarn smoothly without snagging, and the soft elastomer grip stays firmly in place for years.",
          "Sizes 6.5mm and above switch from aluminium to plastic, and makers who work bulky stitches sometimes find the metal neck slightly short.",
          "Clover Amour crochet hook",
        ),
        amazonPick(
          "tulip-etimo-red-hooks",
          "Splurge",
          "Tulip Etimo Red Crochet Hooks",
          "Tulip",
          "£11-£15 single / £90-£110 set ($14-$18 / $130-$150)",
          "Matte red tip cuts glare under evening lamps (a real win with dark winter yarn shades), slightly pointier hook head slips cleanly into tight stitches, and Japanese finishing feels built to last.",
          "Noticeably pricier than Clover Amour for a difference that comes down to hand shape; plenty of knife-grip crocheters still prefer Clover's flatter thumb pad.",
          "Tulip Etimo Red crochet hook",
        ),
      ],
    },
    {
      id: "knitting-needles",
      title: "Circular knitting needles (100cm / 40in)",
      summary:
        "Even when knitting a blanket flat back and forth, a 100cm circular cable holds 200+ stitches in your lap so the blanket's weight never strains your wrists.",
      picks: [
        amazonPick(
          "knitpro-zing-circular",
          "Budget",
          "KnitPro Zing Fixed Circular (100cm)",
          "KnitPro / Knitter's Pride",
          "£7.50-£9.50 / $10-$14",
          "Lightweight, colour-coded aluminium needles with laser-printed sizes that do not rub off mid-project. A clean, affordable upgrade over generic starter needles.",
          "Tips are blunter than lace needles, the nylon cord holds more curl memory, and the needle-to-cable join can occasionally catch splitty yarn on tight stitches.",
          "KnitPro Zing 100cm circular knitting needles",
        ),
        amazonPick(
          "chiaogoo-red-lace-fixed",
          "Mid-Range",
          "ChiaoGoo Red Lace Fixed Circular (100cm)",
          "ChiaoGoo",
          "£11-£15 / $12-$20",
          "r/knitting's gold standard without paying for a full set. Surgical stainless tips, seamless joins, and the famous nylon-coated multi-strand steel cable with zero memory coil.",
          "Very pointy lace tips can split loosely plied yarns or poke your fingertip if you push stitches off the needle tip.",
          "ChiaoGoo Red Lace 100cm circular knitting needles",
        ),
        amazonPick(
          "chiaogoo-twist-interchangeable",
          "Splurge",
          "ChiaoGoo TWIST Red Lace Interchangeable Set",
          "ChiaoGoo",
          "£140-£185 / $165-$210",
          "Buy-it-for-life stainless steel interchangeable kit covering every blanket gauge and future garment project, with the same kink-free red cables and rock-solid screw joins.",
          "Overkill if you only knit one blanket a year; a single fixed 100cm Red Lace needle gives you the exact same knitting experience for a tenth of the price.",
          "ChiaoGoo TWIST Red Lace interchangeable knitting needle set",
        ),
      ],
    },
    {
      id: "notions-and-blocking",
      title: "Stitch markers, blocking mats & yarn bowls",
      summary:
        "Small studio upgrades that flag month boundaries, square up borders cleanly, and keep yarn balls from bolting across the living room.",
      picks: [
        amazonPick(
          "clover-locking-stitch-markers",
          "Budget",
          "Clover Locking Stitch Markers",
          "Clover",
          "£5-£8 / $6-$10",
          "Clip one into the first stitch of every month so you can read your calendar at a glance. Unlike cheap bulk plastic pins that snap after a few opens, Clover clasps stay springy and snag-free all year.",
          "Thicker than thin metal bulb pins (so they can stretch ultra-fine lace stitches) and sold in smaller packs of 20.",
          "Clover locking stitch markers",
        ),
        amazonPick(
          "knitpro-blocking-mats-blockers",
          "Mid-Range",
          "KnitPro Blocking Mats & Knit Blockers",
          "KnitPro",
          "£25-£45 / $30-$55",
          "Interlocking foam mats with a printed grid make squaring granny squares and straight blanket edges fast, while comb-style Knit Blockers anchor long edges evenly in seconds.",
          "Costs more than plain children's EVA foam play mats (which work identically if you do not care about printed grids), and you still want rustproof T-pins for curved corners.",
          "KnitPro blocking mats knit blockers",
        ),
        amazonPick(
          "darn-good-yarn-rosewood-bowl",
          "Splurge",
          "Darn Good Yarn Rosewood Yarn Bowl",
          "Darn Good Yarn",
          "£55-£60 / $65-$70",
          "Handcrafted Sheesham rosewood with a hefty non-tip base and a roomy 7-inch bowl that holds standard balls and larger yarn cakes cleanly off the floor and away from pet hair.",
          "Strictly optional (plenty of r/crochet veterans use a heavy mug or zippered project bag), pricier to import to the UK, and hand-carved swirl slots can occasionally need light smoothing.",
          "Darn Good Yarn rosewood yarn bowl",
        ),
      ],
    },
  ],
};

export const kitchen: Kit = {
  app: "roast-conductor",
  path: "/roast-conductor/kit",
  pillClass: "rc-pill",
  title: "Roast Conductor Kitchen Kit",
  navLabel: "Kitchen kit",
  calloutHeading: "Curated Sunday roast kitchen kit",
  calloutSummary:
    "Community-tested instant-read thermometers, leave-in probes, heavy roasting tins, carving knives and fat separators sorted by budget, with honest pros and trade-offs.",
  calloutCta: "Browse kitchen kit",
  description:
    "Community-recommended meat thermometers, leave-in probes, roasting tins, carving knives and fat separators, organised by price tier with honest pros and caveats.",
  intro:
    "Roast Conductor handles the backwards timetable, but great roasts still live and die by accurate internal temperatures and steady heat. These picks distil long-running consensus from r/Cooking, r/AskCulinary, r/UK_Food, Serious Eats and Wirecutter into clear Budget, Mid-Range and Splurge tiers with real caveats.",
  categories: [
    {
      id: "instant-read-thermometers",
      title: "Instant-read meat thermometers",
      summary:
        "The single biggest upgrade you can make for Sunday lunch. Probe the thickest part of the joint in seconds instead of relying solely on minutes per kilogram.",
      picks: [
        amazonPick(
          "thermopro-tp19",
          "Budget",
          "ThermoPro TP19 Waterproof Digital Thermometer",
          "ThermoPro",
          "£17-£25 / $25-$30",
          "Fast 2-3 second readings, waterproof casing, auto-rotating backlit screen and magnetic fridge storage at a starter price. r/Cooking's go-to budget instant-read.",
          "Thicker probe tip leaves a slightly wider puncture mark than ThermoWorks models, and long-term hinge durability trails premium units after a few years of heavy kitchen use.",
          "ThermoPro TP19 instant read meat thermometer",
        ),
        amazonPick(
          "thermoworks-thermopop-2",
          "Mid-Range",
          "ThermoWorks ThermoPop 2",
          "ThermoWorks",
          "£35-£45 / $39-$50",
          "Commercial-grade accuracy (+/-0.5°C), slim probe tip, big backlit rotating display and splash-proof body. Widely picked by Wirecutter and r/AskCulinary as the best value-per-pound thermometer.",
          "Takes 2-3 seconds rather than 1 second, and uses a loose plastic probe sheath instead of a folding blade, which is easy to misplace in a crowded utensil drawer.",
          "ThermoWorks ThermoPop 2 thermometer",
        ),
        amazonPick(
          "thermoworks-thermapen-one",
          "Splurge",
          "ThermoWorks Thermapen ONE",
          "ThermoWorks / ETI",
          "£74-£85 / $99-$105",
          "True 1-second readings, waterproof IP67 body, motion-wake screen and a 5-year warranty. Serious Eats' and r/Cooking's gold standard buy-once-cry-once tool that routinely lasts a decade.",
          "Hard to justify if you only cook a handful of roasts each year; a ThermoPop 2 delivers nearly identical accuracy for roughly half the price if you can spare two extra seconds at the oven door.",
          "ThermoWorks Thermapen ONE thermometer",
        ),
      ],
    },
    {
      id: "leave-in-probes",
      title: "Leave-in oven & wireless probes",
      summary:
        "Stays in the joint while the oven door stays shut, sounding an alarm at your exact pull temperature so you never overcook prime rib or dry out turkey breast.",
      picks: [
        amazonPick(
          "thermoworks-chefalarm",
          "Budget",
          "ThermoWorks ChefAlarm",
          "ThermoWorks",
          "£42-£52 / $69-$77",
          "Dedicated high/low temperature alarms, built-in timer, rugged braided probe and zero Bluetooth dropouts or phone-app fuss. Heavily recommended on r/AskCulinary for big holiday roasts and reverse sears.",
          "A wired cable runs past the oven door seal and keeps the display unit on the counter, so you need to stay within earshot of the kitchen.",
          "ThermoWorks ChefAlarm leave in oven thermometer",
        ),
        amazonPick(
          "inkbird-ibbq-4t",
          "Mid-Range",
          "Inkbird IBBQ-4T (4-Probe Wi-Fi)",
          "Inkbird",
          "£64-£76 / $70-$90",
          "Tracks up to four probes over Wi-Fi with temperature graphs on your phone, so you can monitor a main joint, oven cavity temperature and a second cut at once without spending premium multi-probe money.",
          "Four braided cables add worktop clutter for a simple Sunday chicken, the app is utilitarian rather than sleek, and hardware fit-and-finish sits a step below ThermoWorks.",
          "Inkbird IBBQ-4T WiFi meat thermometer",
        ),
        amazonPick(
          "meater-plus",
          "Splurge",
          "MEATER Plus Wireless Smart Probe",
          "MEATER",
          "£90-£100 / $95-$100",
          "Completely cable-free probe tracking internal meat temperature and ambient oven heat simultaneously, with guided rest alerts in the app. Brilliant for air fryers, rotisseries and tight ovens.",
          "Bluetooth range can drop through heavy oven doors unless the charging block sits right beside the cooker, the thicker probe shaft leaves a bigger hole in small cuts, and you are tied to the smartphone app.",
          "MEATER Plus wireless smart meat thermometer",
        ),
      ],
    },
    {
      id: "roasting-tins",
      title: "Roasting tins & pans",
      summary:
        "Heavy-gauge metal resists warping at 220°C and moves straight to the hob for pan gravy. Always measure your oven shelf including handles before ordering.",
      picks: [
        amazonPick(
          "procook-roasting-tin",
          "Budget",
          "ProCook Heavy-Gauge Stainless Roasting Tin with Rack",
          "ProCook",
          "£20-£45 / $25-$55",
          "A r/UK_Food high-street favourite: sturdy stainless base that resists warping, removable roasting rack for crisp airflow underneath, and sensible everyday pricing.",
          "Takes up real cupboard space, bare stainless needs soaking and scrubbing if drippings scorch, and US availability is limited (many Serious Eats cooks use a heavy rimmed half-sheet pan and wire rack instead).",
          "ProCook stainless steel roasting tin with rack",
        ),
        amazonPick(
          "samuel-groves-roasting-pan",
          "Mid-Range",
          "Samuel Groves Classic Stainless Roasting Pan",
          "Samuel Groves",
          "£60-£145 / $80-$185",
          "British-made commercial-grade stainless steel (with tri-ply options) praised across UK cooking threads for even heat, hob-to-oven gravy making and multi-decade durability.",
          "Noticeably heavier than standard tins once loaded with a large joint and veg, and pricier to import outside the UK.",
          "Samuel Groves stainless steel roasting pan",
        ),
        amazonPick(
          "all-clad-d3-roasting-pan",
          "Splurge",
          "All-Clad D3 Stainless Steel Roasting Pan with Rack",
          "All-Clad",
          "£150-£220 / $150-$180",
          "The Wirecutter and Serious Eats buy-it-for-life benchmark. Bonded tri-ply walls build rich fond without hot spots and bridge two hob burners cleanly when deglazing gravy.",
          "Expensive for a single-purpose pan you may only haul out for big Sunday lunches and Christmas dinner, heavy to lift from a low oven, and awkward to scrub in a small kitchen sink.",
          "All-Clad stainless steel roasting pan with rack",
        ),
      ],
    },
    {
      id: "carving-knives-and-boards",
      title: "Carving knives & boards",
      summary:
        "A long, narrow slicing blade glides across roast beef or turkey in one draw instead of sawing, and a heavy grooved board stops resting juices flooding the counter.",
      picks: [
        amazonPick(
          "victorinox-fibrox-carving-knife",
          "Budget",
          "Victorinox Fibrox Pro Carving Knife (20-25cm)",
          "Victorinox",
          "£30-£45 / $35-$55",
          "The undisputed r/Cooking and Serious Eats value champion. Takes a razor edge effortlessly, slices cleanly without shredding, and the textured Fibrox grip stays non-slip even with greasy hands.",
          "Utilitarian stamped plastic handle has no dining-table prestige, and softer Swiss steel needs a quick swipe on a honing steel regularly to hold its bite.",
          "Victorinox Fibrox carving knife",
        ),
        amazonPick(
          "oxo-good-grips-carving-board",
          "Mid-Range",
          "OXO Good Grips Carving & Cutting Board",
          "OXO",
          "£25-£40 / $25-$40",
          "Deep perimeter juice channels catch roast drippings before they run onto the worktop, rubberised borders stop the board sliding under the knife, and it goes straight into the dishwasher after poultry prep.",
          "Polypropylene develops knife grooves over time and looks strictly utilitarian compared with a thick end-grain hardwood carving block.",
          "OXO Good Grips carving cutting board",
        ),
        amazonPick(
          "wusthof-classic-carving-knife",
          "Splurge",
          "Wusthof Classic Carving Knife (20-23cm)",
          "Wusthof",
          "£110-£140 / $140-$180",
          "Forged German steel with reassuring weight, full-tang balance and classic triple-rivet styling that feels at home carving a holiday rib roast at the table for decades.",
          "Three to four times the price of the Victorinox Fibrox with little real-world slicing difference, and the full bolster can get in the way when sharpening on a whetstone.",
          "Wusthof Classic carving knife",
        ),
      ],
    },
    {
      id: "gravy-and-fat-separators",
      title: "Fat separators & gravy jugs",
      summary:
        "Turns pan drippings into glossy, full-flavoured gravy instead of an oily slick, without painstakingly spooning fat off the top while everything else cools.",
      picks: [
        amazonPick(
          "pyrex-jug-fine-strainer",
          "Budget",
          "Pyrex Glass Measuring Jug & Fine Mesh Strainer",
          "Pyrex",
          "£10-£18 / $12-$22",
          "Heatproof borosilicate glass shrugs off boiling stock straight from the tin, never stains or absorbs garlic odours, and earns its cupboard space all week long.",
          "Skimming fat manually with a ladle takes patience and always leaves a thin film behind compared with a purpose-built bottom-release separator.",
          "Pyrex glass measuring jug fine mesh strainer",
        ),
        amazonPick(
          "oxo-good-grips-fat-separator",
          "Mid-Range",
          "OXO Good Grips 4-Cup Fat Separator (Bottom-Release)",
          "OXO",
          "£18-£25 / $20-$33",
          "Community and America's Test Kitchen favourite. Squeeze the handle trigger to drain clear meat juices from the bottom while floating fat stays trapped on top, with a strainer lid catching herbs and pan bits.",
          "Plastic body can cloud or pick up roasted-onion odours over years of use, and the spring-loaded stopper valve needs a thorough wash so grease never builds up in the seal.",
          "OXO Good Grips 4 cup fat separator",
        ),
        amazonPick(
          "le-creuset-stoneware-gravy-boat",
          "Splurge",
          "Le Creuset Stoneware Heritage Gravy Boat (460ml / 16oz)",
          "Le Creuset",
          "£25-£32 / $35-$38",
          "High-fired glazed stoneware keeps pan gravy piping hot at the table through second helpings, pours cleanly without drips, goes straight into the oven, microwave or dishwasher, and carries a 10-year warranty.",
          "Does not separate fat on its own (pair it with a separator or skim first), includes no matching saucer to catch stray drops, and feels noticeably heavy when full.",
          "Le Creuset stoneware gravy boat",
        ),
      ],
    },
  ],
};

const kitsByApp: Partial<Record<string, Kit>> = {
  "roast-conductor": kitchen,
  "loop-year": supplies,
};

export function kitForApp(app: string): Kit | null {
  return kitsByApp[app] ?? null;
}

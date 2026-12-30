type Market = "UK" | "US";
type YarnShop = "LoveCrafts" | "Hobbii";
type Shop = Market | YarnShop;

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
type Resource = { title: string; advice: string; links: Destination[] };
export type Kit = { path: string; title: string; description: string; items: Resource[] };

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

function item(title: string, advice: string, query: string): Resource {
  return { title, advice, links: searches(query) };
}

export const supplies: Kit = {
  path: "/loop-year/supplies",
  title: "Loop Year Supplies & Yarn Kit",
  description: "Choose yarn, needles and crochet tools for a temperature blanket, from the first swatch to the final border.",
  items: [
    {
      title: "Yarn weights and fibres",
      advice: "Try DK for lighter rows or aran for a thicker blanket. Pick one range with enough shades for your chart. Compare the care labels on wool, cotton and acrylic, then wash a swatch before you commit.",
      links: [
        yarn("LoveCrafts", "https://www.lovecrafts.com/en-gb/collections/yarns"),
        yarn("Hobbii", "https://hobbii.co.uk/collections/yarn"),
      ],
    },
    item("Ergonomic crochet hooks", "Try a cushioned grip in the size suggested on the yarn band. Make a few rows to check how the handle sits in your hand.", "ergonomic crochet hooks"),
    item("Circular knitting needles", "For a wide blanket, a long flexible cable lets the stitches rest in your lap while you knit back and forth.", "100cm circular knitting needles"),
    item("Stitch markers and row counters", "Use locking markers to flag the first stitch of each month and a counter to keep your place between sessions.", "locking stitch markers row counter"),
    item("Blocking mats and T-pins", "Look for interlocking mats with a printed grid and rustproof pins to help square up individual blocks.", "blocking mats rustproof T pins"),
    item("Yarn bowls", "Choose a heavy base and a smooth, open slot so you can lift out the yarn when the temperature changes.", "yarn bowl"),
    item("Neck reading light", "An adjustable beam makes it easier to see dark stitches without lighting up the whole room.", "adjustable neck reading light"),
  ],
};

export const kitchen: Kit = {
  path: "/roast-conductor/kit",
  title: "Roast Conductor Kitchen Kit",
  description: "Plan your Sunday roast with a guide to choosing thermometers, roasting tins, carving tools and gravy jugs.",
  items: [
    item("Instant-read digital thermometer", "A slim folding probe with a rotating display makes it easier to check several spots in a joint.", "instant read digital probe thermometer"),
    item("Leave-in oven probe", "Check the probe and cable ratings against your oven settings. A separate display lets you follow the roast with the door closed.", "leave in oven probe thermometer"),
    item("Heavy-gauge roasting tin and rack", "Measure the oven shelf and include the handles in your measurements. A removable rack leaves room underneath for the drippings.", "heavy gauge roasting tin with rack"),
    item("Carving knife", "Choose a blade long enough to slice across your usual joint in a single draw.", "carving knife for roast"),
    item("Carving board", "Look for a stable board with a deep juice groove and space to lay out the first few slices.", "carving board juice groove"),
    item("Fat-separator gravy jug", "A low spout lets you pour off the juices beneath the fat. Check the capacity against the amount of gravy you usually make.", "fat separator gravy jug"),
    item("Foil for resting", "A wide roll lets you make a loose tent over the joint without joining sheets together.", "wide kitchen foil"),
    item("Kitchen timer", "Separate countdowns help you track resting time and the last few minutes of the roast potatoes.", "dual kitchen timer"),
  ],
};

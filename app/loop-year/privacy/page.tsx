import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Loop Year privacy policy",
  description:
    "How Loop Year handles your data, how RevenueCat manages purchases and how to turn off in-app product analytics in Settings.",
  alternates: { canonical: "/loop-year/privacy" },
  openGraph: {
    title: "Loop Year privacy policy | Frazzled Productions",
    description:
      "How Loop Year handles your data, how RevenueCat manages purchases and how to turn off in-app product analytics in Settings.",
    url: "/loop-year/privacy",
  },
};

const contactEmail = "hello@frazzledproductions.com";
const privacyEmail = "privacy@frazzledproductions.com";

export default function LoopYearPrivacyPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Loop Year privacy policy
      </h1>
      <p>Last updated and effective 22 December 2026</p>
      <p>
        <strong>Changes:</strong> on 13 December 2026 we corrected how we
        describe RevenueCat: the app contacts it each time it opens, whether or
        not you buy anything; the ID it uses is random, not anonymous, and the
        data is linked to your copy of the app. RevenueCat also receives the
        identifier iOS gives the app on your device. We added our legal basis
        for this and how long the data is kept if you never buy. On 15 December
        2026 we added Apple Ads attribution through RevenueCat.
        On 20 December 2026 we added how PostHog links app use to purchases
        and how to turn off analytics in the app.
        On 22 December 2026 we added crash reports, which start with a coming
        update of the app.
      </p>

      <p className="text-lg">
        <strong>In short:</strong> Loop Year has no accounts, no adverts in the
        app and no cross-app tracking. You can turn off in-app analytics
        in Settings. Your blankets stay on your iPhone. To
        look up the weather, the app sends the place you chose to Apple Weather
        (and, for days before August 2021, nearby weather station numbers and
        years to Meteostat, through Cloudflare). Each time the app opens,
        whether or not you buy anything, it contacts our payment partner
        RevenueCat to load the price and check for an unlock. RevenueCat
        receives a random ID created by the app and the technical details
        below. If you buy the unlock, RevenueCat also processes your purchase
        so the unlock works and can be restored, and counts how many unlocks
        are sold. We never see your location, and the app never asks for it.
        If the app crashes, it sends an anonymous crash report to Sentry in the EU.
      </p>

      <h2>Who we are</h2>
      <p>
        Loop Year is made by Frazzled Productions Ltd, a company registered in
        England and Wales (company number 17258540), registered office 71-75
        Shelton Street, Covent Garden, London, WC2H 9JQ. We are the data
        controller for the app. Contact us about anything in this policy at{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>What stays on your iPhone</h2>
      <p>
        Everything you make in the app is stored only on your iPhone and is never
        sent to us:
      </p>
      <ul>
        <li>
          your blankets: the place and its map position, the start date, your
          colours and temperature bands, the colour of each day&apos;s row, the
          rows you have ticked off and any colours you set by hand
        </li>
        <li>the measurements you enter in the yarn and length planner</li>
        <li>
          your settings, such as the temperature unit and the evening reminder
          time
        </li>
        <li>
          older weather records downloaded from Meteostat, kept in the app&apos;s
          cache so they are not downloaded again
        </li>
      </ul>
      <p>
        We do not run any servers for the app and you do not create an account.
        Deleting the app deletes this data. If you back up your iPhone to iCloud
        or a computer, Apple includes app data in that backup under Apple&apos;s
        own terms.
      </p>

      <h2>Finding your place</h2>
      <p>
        You choose a town by typing its name. The search uses Apple Maps, so
        what you type is sent to Apple to suggest matching places and to find
        the chosen place&apos;s map position and time zone. Apple handles this
        under the{" "}
        <a
          href="https://www.apple.com/legal/privacy/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Apple Privacy Policy
        </a>
        . The app does not use your iPhone&apos;s location and never asks for
        permission to.
      </p>

      <h2>Looking up the weather</h2>
      <p>
        Each row&apos;s colour comes from that day&apos;s temperature at the place
        you chose. To get it:
      </p>
      <ul>
        <li>
          <strong>Apple Weather (WeatherKit).</strong> For days from 1 August
          2021 onwards, your iPhone sends Apple the map position of the place
          you chose (not your own location) and the dates needed, and Apple
          returns the temperatures. This request goes from your iPhone to Apple;
          it does not pass through us. Apple handles it under the Apple Privacy
          Policy.
        </li>
        <li>
          <strong>Meteostat.</strong> For blankets with days before 1 August
          2021, such as a birth-year blanket, the app picks the nearest weather
          stations on your iPhone, from a list built into the app. It may
          download records from several nearby stations, for each year needed,
          from data.meteostat.net. Each request contains a station number, a
          year, the app&apos;s name and standard technical details such as your
          language setting. It never contains your place or its map position,
          but those stations are near the place you chose, and the year may be
          your birth year. Requests pass through Cloudflare, which Meteostat
          uses to deliver its files, and which handles your device&apos;s IP
          address under its own{" "}
          <a
            href="https://www.cloudflare.com/privacypolicy/"
            target="_blank"
            rel="noopener noreferrer"
          >
            privacy policy
          </a>
          . Cloudflare is based in the United States, so this data may be
          processed there. Meteostat records an anonymised IP address, your
          approximate location and country, your operating system and the time
          of the request, under its{" "}
          <a
            href="https://meteostat.net/en/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            privacy policy
          </a>
          .
        </li>
      </ul>
      <p>
        For days from Apple Weather, the app keeps each day&apos;s colour, not
        the temperature. We never receive the contents of your blanket.
      </p>

      <h2>The evening reminder</h2>
      <p>
        The reminder is off until you turn it on, and the app asks for
        permission to send notifications only at that point. Reminders are
        scheduled by iOS on your iPhone; no notification server is involved and
        nothing is sent to us.
      </p>

      <h2>Your purchase (RevenueCat)</h2>
      <p>
        Loop Year offers a yearly subscription and a lifetime purchase through the App Store. Apple
        handles the payment; we never see your name, Apple Account or card
        details.
      </p>
      <p>
        To show the price, confirm the unlock and let you restore it, the app
        uses{" "}
        <a href="https://www.revenuecat.com" target="_blank" rel="noopener noreferrer">
          RevenueCat
        </a>{" "}
        (RevenueCat, Inc.), which processes the data on our behalf. The app
        contacts RevenueCat each time it opens, whether or not you buy anything.
        RevenueCat receives:
      </p>
      <ul>
        <li>
          a random app user ID created by the app (it is not your name, email
          or Apple Account)
        </li>
        <li>
          if you buy the unlock, your purchase history for this app: what was
          bought, when, the price and currency, and the App Store transaction
          record
        </li>
        <li>
          technical details needed to deliver the service, such as the app
          version, iOS version, device model, country and IP address, and the
          identifier iOS gives the app on your device (not your advertising
          identifier)
        </li>
      </ul>
      <p>
        We use this to show the price, to provide the unlock (to make the app
        work) and to count how many unlocks are sold. RevenueCat keeps this data
        under the random ID, so it is linked to your copy of the app. It does
        not include your name or email, is not used to show you adverts and is
        not used to track you across other apps or websites. If you download the
        app after tapping one of our Apple Ads adverts, the app passes
        Apple&apos;s attribution token to RevenueCat, which asks Apple which of
        our adverts led to the download, so we can see which adverts bring in
        downloads and unlocks (Apple Ads attribution); this is linked to the
        random ID above and is never used to track you across other
        companies&apos; apps or websites. Read{" "}
        <a
          href="https://www.revenuecat.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          RevenueCat&apos;s privacy policy
        </a>{" "}
        for how RevenueCat handles data. RevenueCat is based in the United
        States, so this data may be processed there, under the safeguards
        described in its policy.
      </p>
      <p>
        Our legal bases under UK and EU data protection law are performing our
        contract with you (providing the unlock you bought), our legitimate
        interest in showing the price and restoring purchases, and our
        legitimate interest in understanding sales of the app. We keep purchase
        records for as long as they are needed to let you restore your purchase
        and to meet our accounting obligations. If you never buy, RevenueCat may
        keep the random ID and technical details for as long as we use
        RevenueCat, unless you ask us to delete them sooner.
      </p>

      <h2>Product Analytics (PostHog EU Cloud)</h2>
      <p>
        When analytics is on, Loop Year sends events to
        PostHog EU Cloud (eu.i.posthog.com), hosted in the EU. These tell us
        how far you get through setup, whether you complete an action such as
        ticking off a row, which screen you leave the app on and when you see
        the screen offering the paid unlock.
      </p>
      <p>
        IP addresses are anonymised. Events exclude personal content such as
        names, email addresses, notes, coordinates or blanket project names.
        We use no advertising identifiers (IDFA) and do not track you across
        apps or websites, so you will not see an App Tracking Transparency
        (ATT) prompt.
      </p>
      <p>
        <strong>Anonymous Analytics</strong> starts on or off depending on
        your App Store region. If that is unavailable, the app uses your
        device region. Your saved choice takes priority.
      </p>
      <ul>
        <li>
          <strong>EU and EEA.</strong> In all 30 countries of the European
          Economic Area, analytics is off by default. The same applies if
          your region is unknown. The app sends no analytics events unless
          you choose Allow when prompted or switch analytics on in Settings.
        </li>
        <li>
          <strong>UK, United States and all other known regions.</strong>{" "}
          Analytics is on by default. In the UK we rely on the statistical
          purposes exception under the Data (Use and Access) Act 2025.
          We use aggregate statistics to improve the app. We do not use
          analytics for advertising or profiling.
        </li>
      </ul>
      <p>
        You can change your choice at any time in your blanket settings.
        Turning off Anonymous Analytics immediately stops in-app event
        collection and cancels pending uploads. It cannot recall events
        already received.
      </p>
      <p>
        <strong>Purchases and subscriptions.</strong> RevenueCat sends
        verified App Store purchase and subscription events directly from
        its servers to PostHog EU Cloud (eu.i.posthog.com). The only user
        identifier is RevenueCat&apos;s anonymous App User ID. These events
        contain no names, email addresses or advertising identifiers.
        When in-app analytics is on, the same random ID links app activity
        to purchases so we can see which features help people upgrade.
      </p>
      <p>
        Even when in-app analytics is off, RevenueCat continues to send
        these separate events so we can understand billing and changes
        to access to paid features.
      </p>

      <h2>Crash reports (Sentry EU)</h2>
      <p>
        If Loop Year crashes, it sends an anonymous crash report the next time
        it opens. Reports go to{" "}
        <a href="https://sentry.io" target="_blank" rel="noopener noreferrer">
          Sentry
        </a>{" "}
        (Functional Software, Inc.), which processes them on our behalf in its EU
        region (de.sentry.io). They are stored in the EU (Germany).
      </p>
      <p>
        A report holds the technical trace of the crash, the app and iOS versions,
        the device model and when it happened. It contains no name, email address, IP address,
        account or device identifier, and nothing you make in the app, such as blankets or places.
        Like any internet service, Sentry sees your IP address while a report is being
        sent, but the app tells it not to keep it.
      </p>
      <p>
        We use these reports only to find and fix crashes and keep the app stable,
        which is our legitimate interest. They are not linked to who you are, or to the
        random ID RevenueCat uses, and are never used for adverts or to track you.
        Sentry deletes them within 90 days. Sentry is based in the United States, so if
        its staff there need access, the safeguards in our data processing agreement with it apply.
      </p>
      <p>
        Crash reports are separate from Anonymous Analytics: turning that off does
        not turn them off.
      </p>

      <h2>What we do not do</h2>
      <ul>
        <li>No accounts or sign-in.</li>
        <li>
          No adverts in the app, and no cross-app tracking. RevenueCat counts how many
          unlocks are sold and, for people who came from one of our Apple Ads
          adverts, which advert they came from.
        </li>
        <li>We never sell your data. We share it only with the services named here.</li>
        <li>
          No access to your location, contacts, photos, camera or microphone.
        </li>
      </ul>
      <p>
        If you have chosen in iOS Settings to share analytics with app
        developers, Apple may send us anonymous crash reports and usage
        statistics. That is controlled by Apple and you can turn it off in
        Settings, under Privacy and Security, then Analytics and Improvements.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right to ask for a copy of personal data we hold about you,
        to have it corrected or deleted, and to object to how it is used.
        Because the purchase record sits under a random ID, we may need your
        help to find it (for example, the date you bought the unlock). Email{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a> and we will respond
        within one month. If you are unhappy with how we use your data, email{" "}
        <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>. We will
        acknowledge your complaint within 30 days and try to resolve it. You can
        also complain to the UK Information Commissioner&apos;s Office at{" "}
        <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">
          ico.org.uk
        </a>
        .
      </p>

      <h2>Children</h2>
      <p>
        Loop Year is a general crafting app and does not knowingly collect
        personal data from anyone, including children.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If the app starts handling data differently, we will update this page
        and its effective date before the change reaches the App Store.
      </p>

      <h2>This website</h2>
      <p>
        This policy covers the Loop Year app. The Frazzled Productions website
        counts page visits with Cloudflare Web Analytics, which does not collect
        personal data, and keeps a daily total of clicks on two of its links.
        The{" "}
        <Link href="/privacy">website privacy notice</Link> explains how the
        website handles your data.
      </p>
    </article>
  );
}

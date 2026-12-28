import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Roast Conductor privacy policy",
  description:
    "How Roast Conductor handles your data, how RevenueCat manages purchases and how to turn off in-app product analytics in Settings.",
  alternates: { canonical: "/roast-conductor/privacy" },
  openGraph: {
    title: "Roast Conductor privacy policy | Frazzled Productions",
    description:
      "How Roast Conductor handles your data, how RevenueCat manages purchases and how to turn off in-app product analytics in Settings.",
    url: "/roast-conductor/privacy",
  },
};

const contactEmail = "hello@frazzledproductions.com";
const privacyEmail = "privacy@frazzledproductions.com";

export default function RoastConductorPrivacyPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Roast Conductor privacy policy
      </h1>
      <p>Last updated and effective 22 December 2026</p>
      <p>
        <strong>Changes:</strong> on 11 October 2026 we added how the app handles
        reminders, widgets, the Apple Watch app and your region. None of these sends
        data to us, and nothing else changed. On 17 October 2026 we added how to
        complain to us about how we use your data. Later the same day we made the
        policy more precise: the device identifier RevenueCat receives, the copy the
        widget and Apple Watch app keep after the app is deleted, how a recipe page is
        fetched and what an import saves, and saving a plan picture to Photos. On 23
        October 2026 we added Cook together, which shares a menu you choose with the
        people you invite through your own iCloud account. On 3 November 2026 we
        corrected how we describe RevenueCat: the app contacts it each time it opens,
        whether or not you buy anything; the ID it uses is random, and the data is
        linked to your copy of the app. We also added our legal basis for this and
        how long the data is kept if you never buy. On 15 December 2026 we corrected
        where your menus are kept: on your devices and, if iCloud is on, in your own
        iCloud account, so they sync between your devices. We
        also added Apple Ads attribution through RevenueCat.
        On 20 December 2026 we added how PostHog links app use to purchases
        and how to turn off analytics in the app.
        On 22 December 2026 we added crash reports, which start with a coming
        update of the app.
      </p>

      <p className="text-lg">
        <strong>In short:</strong> Roast Conductor has no accounts, no adverts in the
        app and no cross-app tracking. You can turn off in-app analytics
        in Settings. Our payment partner RevenueCat counts how many unlocks are
        sold. Your menus and plans stay on your devices and, if iCloud is on, sync
        through your own iCloud account. Frazzled Productions never sees them. If
        you choose Cook together, the menu you share is kept in your iCloud account and
        shared, through Apple&apos;s iCloud, with the people you invite. We never see
        it. Nothing you make in the app is sent to us.
        Each time the app opens, whether or not you buy anything, it
        contacts our payment partner RevenueCat to load the price and check for an
        unlock. RevenueCat receives a random ID created by the app and the technical
        details below. If you buy the unlock, RevenueCat also processes your purchase
        so the unlock works and can be restored.
        If the app crashes, it sends an anonymous crash report to Sentry in the EU.
      </p>

      <h2>Who we are</h2>
      <p>
        Roast Conductor is made by Frazzled Productions Ltd, a company registered in
        England and Wales (company number 17258540), registered office 71-75 Shelton
        Street, Covent Garden, London, WC2H 9JQ. We are the data controller for the
        app. Contact us about anything in this policy at{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>What stays on your devices</h2>
      <p>
        Everything you make in the app stays on your iPhone or iPad and, if iCloud is
        on, syncs through your own iCloud account, as described below. Frazzled
        Productions never sees it and it is never sent to us:
      </p>
      <ul>
        <li>your menus, dishes, steps, serving times, plans and any helpers&apos; names you add</li>
        <li>your settings, such as oven type, temperature unit and preheat time</li>
        <li>
          cook mode alarms, notifications and the Live Activity, which are scheduled
          and shown by iOS on your device
        </li>
        <li>
          reminders, such as fridge, day-before and leftovers reminders, which are
          local notifications created and scheduled on your device, not sent from a
          server
        </li>
        <li>
          the data the widgets show, which they read from a copy the app keeps on
          the same device
        </li>
      </ul>
      <p>
        <strong>Apple Watch.</strong> If you use the Apple Watch app, your iPhone
        sends your current cook and upcoming dinners to your paired Apple Watch using
        Apple&apos;s WatchConnectivity, where the watch app keeps a copy to show you,
        and the watch sends back the steps you mark done. This goes between your own
        devices; nothing is sent to us.
      </p>
      <p>
        <strong>Your region.</strong> The app chooses the UK or US edition (for
        example °C or °F, kilograms or pounds) from your device&apos;s region setting,
        read on the device. The US and Canada get the US edition; Canada follows
        Health Canada&apos;s guidance. It does not use your location and does not
        send your region to us.
      </p>
      <p>
        We do not run any servers for the app and you do not create an account.
        Deleting the app deletes this data from that device, apart from a small copy of
        your next dinner and any cook in progress that the widget and Apple Watch app
        keep in your device&apos;s keychain (iOS&apos;s secure storage), which iOS does not
        remove when an app is deleted; that copy never leaves your devices. What iCloud
        sync keeps in your iCloud account stays there until you delete it in your
        iCloud settings. If you back up
        your iPhone or iPad to iCloud or a computer, Apple includes app data in that
        backup under Apple&apos;s own terms.
      </p>

      <h2>iCloud sync</h2>
      <p>
        If your iPhone or iPad is signed in to iCloud, Roast Conductor keeps your
        menus, Your dishes and Your kitchen settings in your own iCloud account using
        Apple&apos;s CloudKit and iCloud key-value storage, so they appear on your other
        devices signed in to the same account. There is no setting and nothing to buy.
        The contents of your menus and dishes are stored in iCloud&apos;s encrypted
        fields. We run no server for this and cannot read it; Apple stores it under its
        own terms and privacy policy. If you are not signed in to iCloud, your menus
        stay on that device only.
      </p>

      <h2>Cooking together (iCloud sharing)</h2>
      <p>
        When you share a menu live with Cook together, Roast Conductor stores it in
        your iCloud account using Apple&apos;s CloudKit and shares it with the people
        you invite: the menu&apos;s name, dishes, steps and times, the dishes&apos;
        ingredients and recipe links, how many you are cooking for, the jobs for the day
        before, your helpers&apos; names and your own name as you give it, which steps
        were ticked Done, when and
        by whom, and who each person says they are in the plan and when their device
        last checked in. Anyone you invite can read and change the plan. People you
        invite can also see your name and contact as iCloud shows it on the invite.
      </p>
      <p>
        The plan itself (dishes, steps, times, names and who ticked what) is stored in
        iCloud&apos;s encrypted fields, which Apple says it cannot read. The menu&apos;s name
        is shown on the invite, so iCloud holds it unencrypted, along with technical
        details such as record IDs and when changes were made.
      </p>
      <p>
        We run no server for this and cannot read it; Apple stores it under its own
        terms and privacy policy. Stop sharing (or delete the menu) to remove the plan
        from everyone else&apos;s devices and from your iCloud: it removes everyone at
        once. A copy someone saves to their
        own menus stays on their device after you stop sharing. Deleting the app does
        not remove a shared plan from iCloud: stop sharing first. Anyone can leave a
        plan shared with them; leaving removes only their access, and the steps they
        ticked stay in your copy of the plan until you stop sharing. If you sign out of
        iCloud, plans shared with you are removed from this device.
      </p>

      <h2>Your purchase (RevenueCat)</h2>
      <p>
        Roast Conductor offers a one-time unlock bought through the App Store. Apple
        handles the payment; we never see your name, Apple Account or card details.
      </p>
      <p>
        To show the price, confirm the unlock and let you restore it, the app uses{" "}
        <a href="https://www.revenuecat.com" target="_blank" rel="noopener noreferrer">
          RevenueCat
        </a>{" "}
        (RevenueCat, Inc.), which processes the data on our behalf. The app contacts
        RevenueCat each time it opens, whether or not you buy anything. RevenueCat
        receives:
      </p>
      <ul>
        <li>a random app user ID created by the app (it is not your name, email or Apple Account)</li>
        <li>
          if you buy the unlock, your purchase history for this app: what was bought,
          when, the price and currency, and the App Store transaction record
        </li>
        <li>
          technical details needed to deliver the service, such as the app version,
          iOS version, device model, country and IP address, and the identifier iOS
          gives the app on your device (not your advertising identifier)
        </li>
      </ul>
      <p>
        We use this to show the price, to provide the unlock (to make the app work)
        and to count how many unlocks are sold. RevenueCat keeps this data under the
        random ID, so it is linked to your copy of the app. It does not include your
        name or email, is not used to show you adverts and is not used to track you
        across other apps or websites.
        If you download the app after tapping one of our Apple Ads adverts, the app
        passes Apple&apos;s attribution token to RevenueCat, which asks Apple which of our
        adverts led to the download, so we can see which adverts bring in downloads and
        unlocks (Apple Ads attribution); this is linked to the random ID above and is
        never used to track you across other companies&apos; apps or websites.
        Read{" "}
        <a
          href="https://www.revenuecat.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          RevenueCat&apos;s privacy policy
        </a>{" "}
        for how RevenueCat handles data. RevenueCat is based in the United States, so
        this data may be processed there, under the safeguards described in its
        policy.
      </p>
      <p>
        Our legal bases under UK and EU data protection law are performing our
        contract with you (providing the unlock you bought), our legitimate interest
        in showing the price and restoring purchases, and our legitimate interest in
        understanding sales of the app. We keep purchase records for as long as they
        are needed to let you restore your purchase and to meet our accounting
        obligations. If you never buy, RevenueCat may keep the random ID and technical
        details for as long as we use RevenueCat, unless you ask us to delete them
        sooner.
      </p>

      <h2>Importing a recipe from a link</h2>
      <p>
        With the unlock, you can build a dish from a recipe web page by pasting its
        link, or by pasting the method itself. When you do:
      </p>
      <ul>
        <li>
          for a link, your device fetches that public web page directly from the
          website you linked to, much as Safari would; the request names Roast
          Conductor as the app asking
        </li>
        <li>
          the page (or the method you pasted) is read on your device, using
          on-device Apple Intelligence where it is available, and nothing about it is
          sent to us or to any AI service
        </li>
        <li>
          the app saves only the dish, its steps, its ingredients list, how many it
          serves and the link, never the full page
        </li>
      </ul>

      <h2>Product Analytics (PostHog EU Cloud)</h2>
      <p>
        When analytics is on, Roast Conductor sends events to
        PostHog EU Cloud (eu.i.posthog.com), hosted in the EU. These tell us
        how far you get through setup, whether you complete an action such as
        finishing a cook, which screen you leave the app on and when you see
        the screen offering the paid unlock.
      </p>
      <p>
        IP addresses are anonymised. Events exclude personal content such as
        names, email addresses, notes, recipes, dishes or menu names.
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
        You can change your choice at any time in Your kitchen settings.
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
        If Roast Conductor crashes, it sends an anonymous crash report the next time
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
        account or device identifier, and nothing you make in the app, such as menus, dishes or recipes.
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
        <li>No accounts or sign-in (Cook together uses your own iCloud account).</li>
        <li>
          No adverts in the app, and no cross-app tracking. RevenueCat counts how many unlocks
          are sold and, for people who came from one of our Apple Ads adverts, which
          advert they came from.
        </li>
        <li>
          We never sell your data, and we share it only with the people you choose and
          the services this policy names.
        </li>
        <li>No access to your contacts, location, camera or microphone.</li>
        <li>
          The app never reads your photos. It only saves a plan picture to Photos
          when you choose Save Image.
        </li>
      </ul>
      <p>
        If you have chosen in iOS Settings to share analytics with app developers,
        Apple may send us anonymous crash reports and usage statistics. That is
        controlled by Apple and you can turn it off in Settings, under Privacy and
        Security, then Analytics and Improvements.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right to ask for a copy of personal data we hold about you, to
        have it corrected or deleted, and to object to how it is used. Because the
        purchase record sits under a random ID, we may need your help to find it
        (for example, the date you bought the unlock). Email{" "}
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
        Roast Conductor is a general cooking app and does not knowingly collect
        personal data from anyone, including children.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If the app starts handling data differently, we will update this page and
        its effective date before the change reaches the App Store.
      </p>

      <h2>This website</h2>
      <p>
        This policy covers the Roast Conductor app. The Frazzled Productions website
        counts page visits with Cloudflare Web Analytics, which does not collect
        personal data, and keeps a daily total of clicks on two of its links.
        The{" "}
        <Link href="/privacy">website privacy notice</Link> explains how the
        website handles your data.
      </p>
    </article>
  );
}

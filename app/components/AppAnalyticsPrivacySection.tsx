interface AppAnalyticsPrivacySectionProps {
  appName: string;
  actionExample: string;
  excludedContent: string;
  settingsLocation: string;
}

export function AppAnalyticsPrivacySection({
  appName,
  actionExample,
  excludedContent,
  settingsLocation,
}: AppAnalyticsPrivacySectionProps) {
  return (
    <>
      <p>
        When analytics is on, {appName} sends events to PostHog EU Cloud
        (eu.i.posthog.com), hosted in the EU. These tell us how far you get
        through setup, whether you complete an action such as {actionExample},
        which screen you leave the app on and when you see the screen offering
        the paid unlock.
      </p>
      <p>
        IP addresses are anonymised. Events exclude personal content such as{" "}
        {excludedContent}. We use no advertising identifiers (IDFA) and do not
        track you across apps or websites, so you will not see an App Tracking
        Transparency (ATT) prompt.
      </p>
      <p>
        <strong>Anonymous Analytics</strong> starts on or off depending on your
        App Store region. If that is unavailable, the app uses your device
        region. Your saved choice takes priority.
      </p>
      <ul>
        <li>
          <strong>EU and EEA.</strong> In all 30 countries of the European
          Economic Area, analytics is off by default. The same applies if your
          region is unknown. The app sends no analytics events unless you choose
          Allow when prompted or switch analytics on in Settings.
        </li>
        <li>
          <strong>UK, United States and all other known regions.</strong>{" "}
          Analytics is on by default. In the UK we rely on the statistical
          purposes exception under the Data (Use and Access) Act 2025. We use
          aggregate statistics to improve the app. We do not use analytics for
          advertising or profiling.
        </li>
      </ul>
      <p>
        You can change your choice at any time in {settingsLocation}. Turning
        off Anonymous Analytics immediately stops in-app event collection and
        cancels pending uploads. It cannot recall events already received.
      </p>
      <p>
        <strong>Purchases and subscriptions.</strong> RevenueCat sends verified
        App Store purchase and subscription events directly from its servers to
        PostHog EU Cloud (eu.i.posthog.com). The only user identifier is
        RevenueCat&apos;s random App User ID. These events contain no names,
        email addresses or advertising identifiers. When in-app analytics is on,
        the same random ID links app activity to purchases so we can see which
        features help people upgrade.
      </p>
      <p>
        Even when in-app analytics is off, RevenueCat continues to send these
        separate events so we can understand billing and changes to access to
        paid features.
      </p>
    </>
  );
}

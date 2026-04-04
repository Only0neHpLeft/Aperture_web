import { createLazyFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/shared/components/legal-page";

export const Route = createLazyFileRoute("/privacy")({
  component: () => (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="April 4, 2026"
      sections={[
        {
          title: "Overview",
          content:
            "Aperture (\"we\", \"us\", \"our\") respects your privacy. This policy explains what data we collect, why, and how we handle it. We keep it minimal.",
        },
        {
          title: "Data We Collect",
          content:
            "Analytics: We collect anonymous usage data (page views, device type, country) to understand how the site is used. No personal identifiers are attached.\n\nCookies: We use essential cookies for site functionality (theme preference, session state). No third-party tracking cookies.\n\nWaitlist: If you submit your email to the waitlist, we store it solely to notify you when Aperture becomes available. We do not share it.\n\nPlayground: Prompts entered in the Playground are processed in-memory and not stored on our servers.",
        },
        {
          title: "Data We Do Not Collect",
          content:
            "We do not collect passwords, payment information, location data, browsing history, or any form of personal identification beyond what you voluntarily provide.",
        },
        {
          title: "Third Parties",
          content:
            "We use Vercel for hosting and Clerk for authentication. These services have their own privacy policies. We do not sell, rent, or share your data with any other third parties.",
        },
        {
          title: "Data Retention",
          content:
            "Analytics data is retained in aggregate form. Waitlist emails are retained until you unsubscribe or the waitlist closes. You can request deletion at any time by contacting us.",
        },
        {
          title: "Your Rights",
          content:
            "You have the right to access, correct, or delete any personal data we hold about you. You can opt out of analytics by disabling cookies in your browser. For any requests, contact us at the email below.",
        },
        {
          title: "Contact",
          content:
            "For privacy-related inquiries: privacy@aperture.dev",
        },
      ]}
    />
  ),
});

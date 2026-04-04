import { createLazyFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/shared/components/legal-page";

export const Route = createLazyFileRoute("/cookies")({
  component: () => (
    <LegalPage
      title="Cookie Policy"
      lastUpdated="April 4, 2026"
      sections={[
        {
          title: "What Are Cookies",
          content:
            "Cookies are small text files stored on your device when you visit a website. They help the site remember your preferences and improve your experience.",
        },
        {
          title: "Cookies We Use",
          content:
            "Essential cookies: Theme preference (dark/light mode), cookie consent state. These are required for the site to function properly and cannot be disabled.\n\nAuthentication cookies: If you sign in via the Playground, session cookies are used to maintain your login state. These are managed by Clerk.\n\nWe do not use advertising cookies, social media tracking cookies, or any third-party analytics cookies.",
        },
        {
          title: "How to Control Cookies",
          content:
            "You can delete or block cookies through your browser settings. Note that disabling essential cookies may affect site functionality (e.g., theme preference will reset on each visit).",
        },
        {
          title: "Updates",
          content:
            "We may update this policy if we introduce new features that require additional cookies. Changes will be reflected in the \"Last updated\" date above.",
        },
        {
          title: "Contact",
          content:
            "Questions about our cookie usage: privacy@aperture.dev",
        },
      ]}
    />
  ),
});

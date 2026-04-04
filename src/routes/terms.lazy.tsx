import { createLazyFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/shared/components/legal-page";

export const Route = createLazyFileRoute("/terms")({
  component: () => (
    <LegalPage
      title="Terms of Service"
      lastUpdated="April 4, 2026"
      sections={[
        {
          title: "Acceptance",
          content:
            "By accessing or using Aperture's website, playground, or any associated services, you agree to these terms. If you do not agree, do not use the service.",
        },
        {
          title: "Service Description",
          content:
            "Aperture is a research project providing diffusion foundation models for text, vision, and speech generation. The service is provided \"as is\" for research and evaluation purposes. Features, models, and availability may change without notice.",
        },
        {
          title: "Acceptable Use",
          content:
            "You agree not to:\n\n- Reverse-engineer, decompile, or attempt to extract model weights, architecture details, or proprietary techniques from the service\n- Use the service to generate harmful, illegal, or misleading content\n- Attempt to circumvent rate limits, access controls, or security measures\n- Resell, redistribute, or sublicense access to the service without written permission\n- Scrape, crawl, or systematically download content from the service",
        },
        {
          title: "Intellectual Property",
          content:
            "All models, architectures, training methods, and associated code are the exclusive intellectual property of Aperture. Content you generate through the Playground is yours, but the underlying technology remains ours.\n\nThe Aperture name, logo, and model names (Meridian, Dantian, Qi) are trademarks of Aperture.",
        },
        {
          title: "Limitation of Liability",
          content:
            "Aperture is provided without warranties of any kind. We are not liable for any damages arising from your use of the service, including but not limited to data loss, service interruptions, or inaccuracies in model outputs.\n\nModel outputs should not be relied upon for critical decisions. Always verify generated content independently.",
        },
        {
          title: "Tier Plans & Payments",
          content:
            "Paid tiers (Pro, Max) are subject to the pricing and limits displayed at the time of purchase. We reserve the right to modify pricing with 30 days notice. Refunds are handled on a case-by-case basis.",
        },
        {
          title: "Termination",
          content:
            "We reserve the right to suspend or terminate access for violations of these terms. You may stop using the service at any time.",
        },
        {
          title: "Changes",
          content:
            "We may update these terms as the project evolves. Continued use after changes constitutes acceptance. Significant changes will be announced via the changelog.",
        },
        {
          title: "Contact",
          content:
            "For questions about these terms: legal@aperture.dev",
        },
      ]}
    />
  ),
});

import { Heading, Text } from "@tibeb-ui/ui";

export default function TypographyExample() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      <Text size="sm" tone="muted" weight="medium">
        Quarterly report · Q4 2026
      </Text>
      <Heading level={2} size="2xl">
        Revenue grew 18% across all regions
      </Heading>
      <Text tone="muted">
        Growth was led by Addis Ababa and Hawassa, where same-day delivery launched in October.
        Average order value rose to ETB 1,240.
      </Text>
      <Heading level={3} size="sm" className="mt-4">
        Next steps
      </Heading>
      <Text size="sm">Expand same-day delivery to Adama and Bahir Dar by March.</Text>
    </div>
  );
}

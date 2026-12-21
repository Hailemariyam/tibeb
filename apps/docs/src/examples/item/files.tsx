import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@tibeb-ui/ui";
import { Download } from "lucide-react";

const files = [
  {
    name: "Mesob catalogue 2025.pdf",
    image: "gallery/mesob.svg",
    details: "PDF · 2.4 MB · 24 pages of baskets, with prices in birr",
    updated: "Updated 3 days ago by Liya",
    fresh: true,
  },
  {
    name: "Spice blends price list.pdf",
    image: "gallery/spices.svg",
    details: "PDF · 860 KB · Berbere, mitmita and shiro, wholesale and retail",
    updated: "Updated in March",
    fresh: false,
  },
];

export default function ItemFiles() {
  return (
    <ItemGroup aria-label="Downloads" className="w-full max-w-lg gap-3">
      {files.map((file) => (
        <Item key={file.name} variant="outline">
          <ItemMedia variant="image" className="size-12 sm:size-14">
            <img src={file.image} alt="" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              {file.name}
              {file.fresh ? (
                <Badge tone="primary" size="sm">
                  New
                </Badge>
              ) : null}
            </ItemTitle>
            <ItemDescription>{file.details}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              size="sm"
              variant="outline"
              startIcon={<Download aria-hidden="true" />}
              aria-label={`Download ${file.name}`}
            >
              <span className="max-sm:sr-only">Download</span>
            </Button>
          </ItemActions>
          <ItemFooter className="text-xs text-muted-foreground">{file.updated}</ItemFooter>
        </Item>
      ))}
    </ItemGroup>
  );
}

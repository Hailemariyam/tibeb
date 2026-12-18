import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import { Badge } from "@tibeb-ui/ui";

export default function TabsLine() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-lg">
      <TabsList aria-label="Customer details">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="orders">
          Orders <Badge size="sm">24</Badge>
        </TabsTrigger>
        <TabsTrigger value="invoices">Invoices</TabsTrigger>
        <TabsTrigger value="notes" disabled>
          Notes
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-sm text-muted-foreground">
        Abyssinia Coffee Co. has been a wholesale customer since March 2021.
      </TabsContent>
      <TabsContent value="orders" className="text-sm text-muted-foreground">
        24 orders this year, most recently #5821 on 9 December.
      </TabsContent>
      <TabsContent value="invoices" className="text-sm text-muted-foreground">
        2 invoices are due this month.
      </TabsContent>
    </Tabs>
  );
}

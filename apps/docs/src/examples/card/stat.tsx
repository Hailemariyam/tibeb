import {
  Badge,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@tibeb-ui/ui";
import { formatCurrency, formatPercent } from "@tibeb-ui/utils";
import { TrendingUp } from "lucide-react";

const revenue = { current: 1_284_500, previous: 1_141_800 };
const change = (revenue.current - revenue.previous) / revenue.previous;

export default function CardStat() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardDescription>Revenue this month</CardDescription>
        <CardTitle as="div" className="text-3xl tabular-nums">
          {formatCurrency(revenue.current, "ETB", { maximumFractionDigits: 0 })}
        </CardTitle>
        <CardAction>
          <Badge tone="success">
            <TrendingUp aria-hidden="true" /> +{formatPercent(change, { maximumFractionDigits: 1 })}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Up from {formatCurrency(revenue.previous, "ETB", { maximumFractionDigits: 0 })} last month.
      </CardContent>
    </Card>
  );
}

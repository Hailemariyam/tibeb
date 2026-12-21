import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@tibeb-ui/ui";

const birr = new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB" });
const km = new Intl.NumberFormat("en-ET", { style: "unit", unit: "kilometer" });

const departures = [
  { time: "05:30", to: "Adama", distance: 99, hours: "1 h 30", fare: 350 },
  { time: "06:00", to: "Hawassa", distance: 275, hours: "4 h 30", fare: 820 },
  { time: "06:15", to: "Jimma", distance: 346, hours: "6 h", fare: 960 },
  { time: "06:30", to: "Arba Minch", distance: 505, hours: "8 h 30", fare: 1350 },
  { time: "06:45", to: "Dire Dawa", distance: 515, hours: "9 h", fare: 1400 },
  { time: "07:00", to: "Bahir Dar", distance: 565, hours: "9 h 30", fare: 1480 },
  { time: "07:30", to: "Gondar", distance: 727, hours: "12 h", fare: 1720 },
];

export default function TableCompact() {
  return (
    <Table className="text-[0.8125rem] [&_tbody_th]:py-1.5 [&_td]:py-1.5 [&_thead_th]:h-9">
      <TableCaption>Morning buses from Addis Ababa. Fares are one way.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Departs</TableHead>
          <TableHead>To</TableHead>
          <TableHead numeric>Distance</TableHead>
          <TableHead numeric>Journey</TableHead>
          <TableHead numeric>Fare</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="[&>tr]:border-0 [&>tr:nth-child(odd)]:bg-muted/50">
        {departures.map((bus) => (
          <TableRow key={bus.time}>
            <TableCell className="font-mono tabular-nums">{bus.time}</TableCell>
            <TableHead>{bus.to}</TableHead>
            <TableCell numeric>{km.format(bus.distance)}</TableCell>
            <TableCell numeric className="text-muted-foreground">
              {bus.hours}
            </TableCell>
            <TableCell numeric>{birr.format(bus.fare)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

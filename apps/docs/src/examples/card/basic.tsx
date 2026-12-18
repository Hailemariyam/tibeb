import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@tibeb-ui/ui";

export default function CardBasic() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Upgrade to Business</CardTitle>
        <CardDescription>Unlimited workspaces, audit logs and priority support.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">
          $49 <span className="text-base font-normal text-muted-foreground">/ month</span>
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="ghost">Compare plans</Button>
        <Button>Upgrade</Button>
      </CardFooter>
    </Card>
  );
}

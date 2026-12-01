import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export function AuthCard({
  description,
  footer,
  children,
}: {
  description: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader className="items-center gap-2 text-center">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          פסיפס
        </h1>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
      <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
        {footer}
      </CardFooter>
    </Card>
  );
}

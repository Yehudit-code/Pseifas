import { Suspense } from "react";
import { io } from "next/cache";

import { logout } from "@/features/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted/40 px-4 py-10">
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="items-center gap-2 text-center">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            פסיפס
          </h1>
          <CardDescription>התחברת בהצלחה.</CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm">
          <Suspense fallback={<p className="text-muted-foreground">טוען את החשבון...</p>}>
            <SignedInEmail />
          </Suspense>
        </CardContent>
        <CardFooter className="justify-center">
          <form action={logout}>
            <Button type="submit" variant="outline" size="lg" className="h-11">
              התנתקות
            </Button>
          </form>
        </CardFooter>
      </Card>
    </main>
  );
}

async function SignedInEmail() {
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;

  return (
    <p className="text-muted-foreground">
      {email ? `מחובר בתור ${email}` : "החשבון פעיל."}
    </p>
  );
}

import { Suspense } from "react";
import { redirect } from "next/navigation";

import { ProtectedNav } from "@/components/protected-nav";
import { getSession } from "@/lib/session";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <ProtectedBar />
      </Suspense>
      <div className="flex-1">{children}</div>
    </div>
  );
}

async function ProtectedBar() {
  const { user } = await getSession();
  if (!user) {
    redirect("/login");
  }

  return <ProtectedNav email={user.email ?? ""} />;
}

import Link from "next/link";

export default function ProposalNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-start gap-3 px-4 py-16 text-start">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        ההצעה לא נמצאה
      </h1>
      <p className="text-sm text-muted-foreground">
        ייתכן שההצעה נמחקה, או שאין הרשאה לצפות בה.
      </p>
      <Link
        href="/dashboard"
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        חזרה ללוח שידוכים
      </Link>
    </div>
  );
}

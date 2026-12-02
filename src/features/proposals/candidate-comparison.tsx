import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CandidateListItem } from "@/features/candidates/types";
import { calculateAge } from "@/lib/utils";

export function CandidateComparison({
  groom,
  bride,
  currentYear,
}: {
  groom: CandidateListItem | null;
  bride: CandidateListItem | null;
  currentYear: number;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <CandidateDetailCard
        role="הבחור"
        missingLabel="פרטי הבחור לא נמצאו"
        candidate={groom}
        currentYear={currentYear}
      />
      <CandidateDetailCard
        role="הבחורה"
        missingLabel="פרטי הבחורה לא נמצאו"
        candidate={bride}
        currentYear={currentYear}
      />
    </section>
  );
}

function CandidateDetailCard({
  role,
  missingLabel,
  candidate,
  currentYear,
}: {
  role: string;
  missingLabel: string;
  candidate: CandidateListItem | null;
  currentYear: number;
}) {
  if (!candidate) {
    return (
      <Card className="h-full bg-card shadow-sm">
        <CardHeader className="text-start">
          <p className="text-xs text-muted-foreground">{role}</p>
          <h2 className="font-heading text-lg font-semibold">{missingLabel}</h2>
        </CardHeader>
      </Card>
    );
  }

  const tags = candidate.tags ?? [];
  const age = calculateAge(candidate.birth_year, currentYear);

  return (
    <Card className="h-full bg-card shadow-sm">
      <CardHeader className="text-start">
        <p className="text-xs text-muted-foreground">{role}</p>
        <h2 className="font-heading text-lg font-semibold leading-snug break-words">
          {candidate.full_name}
        </h2>
        <p className="text-sm text-muted-foreground">גיל {age}</p>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-3 text-start">
          <Field label="עדה / מגזר" value={candidate.sector} />
          <Field label="ישיבה / סמינר" value={candidate.institution} />
          <Field label="עיסוק" value={candidate.occupation} />
          <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">תגיות</dt>
            <dd>
              {tags.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <Badge variant="outline">{tag}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-sm text-muted-foreground">אין תגיות</span>
              )}
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">הערות</dt>
            <dd
              className={
                candidate.notes
                  ? "text-sm whitespace-pre-wrap break-words"
                  : "text-sm text-muted-foreground"
              }
            >
              {candidate.notes || "אין הערות"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={value ? "text-sm break-words" : "text-sm text-muted-foreground"}>
        {value || "לא צוין"}
      </dd>
    </div>
  );
}

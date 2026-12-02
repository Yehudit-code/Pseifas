"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DeleteCandidateDialog } from "@/features/candidates/delete-candidate-dialog";
import { genderLabel } from "@/features/candidates/labels";
import type { CandidateListItem } from "@/features/candidates/types";
import { calculateAge } from "@/lib/utils";

export function CandidateCard({
  candidate,
  currentYear,
}: {
  candidate: CandidateListItem;
  currentYear: number;
}) {
  const age = calculateAge(candidate.birth_year, currentYear);
  const tags = candidate.tags ?? [];

  return (
    <Card className="h-full bg-card shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 text-start">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-lg font-semibold leading-snug">
                {candidate.full_name}
              </h2>
              <Badge variant={candidate.gender === "male" ? "default" : "secondary"}>
                {genderLabel(candidate.gender)}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">גיל {age}</p>
          </div>
          <DeleteCandidateDialog id={candidate.id} name={candidate.full_name} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-start">
        <dl className="grid gap-1.5 text-sm">
          <Detail label="מגזר" value={candidate.sector} />
          <Detail label="מוסד" value={candidate.institution} />
          <Detail label="עיסוק" value={candidate.occupation} />
        </dl>
        {tags.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge variant="outline">{tag}</Badge>
              </li>
            ))}
          </ul>
        ) : null}
        {candidate.notes ? (
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {candidate.notes}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-x-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

"use client";

import { useActionState, useState } from "react";
import { profileSchema, type Profile } from "@/content/profile.schema";
import { saveProfileAction, type AdminActionState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const initialActionState: AdminActionState = { status: "idle", message: "" };

function fieldLabel(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export function AdminProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const schemaKeys = Object.keys(profileSchema.shape) as (keyof Profile)[];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      schemaKeys.map((key) => {
        const value = initialProfile[key];
        return [
          key,
          typeof value === "string" ? value : JSON.stringify(value, null, 2),
        ];
      }),
    ),
  );
  const [actionState, formAction, pending] = useActionState(
    saveProfileAction,
    initialActionState,
  );

  const preview = (() => {
    const candidate: Record<string, unknown> = {};
    for (const key of schemaKeys) {
      const current = values[key];
      if (typeof initialProfile[key] === "string") {
        candidate[key] = current;
      } else {
        try {
          candidate[key] = JSON.parse(current);
        } catch {
          return { error: `${fieldLabel(key)} must contain valid JSON.` };
        }
      }
    }
    const result = profileSchema.safeParse(candidate);
    return result.success
      ? { profile: result.data }
      : { error: result.error.issues[0]?.message ?? "Profile validation failed." };
  })();

  const profileJson = preview.profile ? JSON.stringify(preview.profile) : "";

  return (
    <div className="editor-grid">
      <form action={formAction} className="form-layout">
        <input name="profile" type="hidden" value={profileJson} />
        {schemaKeys.map((key) => {
          const isText = typeof initialProfile[key] === "string";
          return (
            <div className="form-field" key={key}>
              <label htmlFor={`profile-${key}`}>{fieldLabel(key)}</label>
              {isText ? (
                <input
                  className="field"
                  id={`profile-${key}`}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [key]: event.target.value }))
                  }
                  value={values[key]}
                />
              ) : (
                <textarea
                  className="textarea-field admin-json-field"
                  id={`profile-${key}`}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [key]: event.target.value }))
                  }
                  rows={Math.min(16, Math.max(5, values[key].split("\n").length))}
                  value={values[key]}
                />
              )}
            </div>
          );
        })}
        <p
          aria-live="polite"
          className="form-status"
          data-state={preview.error ? "error" : actionState.status}
          role={preview.error || actionState.status === "error" ? "alert" : "status"}
        >
          {preview.error ?? actionState.message}
        </p>
        <Button disabled={pending || Boolean(preview.error)} type="submit">
          {pending ? "Validating and committing…" : "Validate and commit profile"}
        </Button>
        {actionState.commitUrl && (
          <a
            className="text-link"
            href={actionState.commitUrl}
            rel="noreferrer"
            target="_blank"
          >
            View saved commit
          </a>
        )}
      </form>
      <Card className="admin-preview">
        <p className="eyebrow">Live preview</p>
        {preview.profile ? (
          <>
            <h2>{preview.profile.headline}</h2>
            <p className="muted">{preview.profile.positioningLine}</p>
            <p className="muted">{preview.profile.summary}</p>
            <p>
              <strong>Current focus:</strong> {preview.profile.now || "Not published"}
            </p>
            <p>
              <strong>Featured repositories:</strong>{" "}
              {preview.profile.featuredRepos.join(", ") || "None"}
            </p>
            <p>
              <strong>Case studies:</strong> {preview.profile.caseStudies.length}
            </p>
            <p>
              <strong>Target roles:</strong>{" "}
              {preview.profile.recruiter.targetRoles.join(", ")}
            </p>
          </>
        ) : (
          <p className="form-status" data-state="error">
            {preview.error}
          </p>
        )}
      </Card>
    </div>
  );
}

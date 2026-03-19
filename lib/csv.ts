"use client";

import type { UserRow } from "@/types/analytics";

function escapeCsvValue(value: string) {
  if (value.includes('"') || value.includes(",") || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function usersToCsv(rows: UserRow[]) {
  const headers = ["User", "Email", "Country", "Revenue", "Status"];
  const lines = [headers.join(",")];

  for (const r of rows) {
    lines.push(
      [
        escapeCsvValue(r.user),
        escapeCsvValue(r.email),
        escapeCsvValue(r.country),
        escapeCsvValue(String(r.revenue)),
        escapeCsvValue(r.status),
      ].join(","),
    );
  }
  return lines.join("\n");
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}


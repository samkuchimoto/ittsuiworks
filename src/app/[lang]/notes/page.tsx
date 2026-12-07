import { redirect } from "next/navigation";

/** One note so far: /notes opens Technical Note 00. */
export default function Notes() {
  redirect("/notes/00-day0-audit");
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { first, parseWeek, type SearchParams } from "@/lib/params";
import { GameForm } from "../game-form";

export const metadata: Metadata = { title: "Add a game" };

export default function NewGamePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <p>
        <Link href="/games/manage">Back to the schedule</Link>
      </p>
      <h1>Add a game</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <NewGameContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewGameContent({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const week = parseWeek(first((await searchParams).week));
  return <GameForm initialValues={week ? { week: String(week) } : {}} />;
}

import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

// Calls to outside services (the schedule, the news, Claude) can take a while. Give them a minute.
export const maxDuration = 60;

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p>
        It takes about a minute. Your picks and your record are private to you.
      </p>
      <section>
        <SignUpForm />
      </section>
      <p>
        Already have an account? <Link href="/sign-in">Sign in</Link>
      </p>
    </>
  );
}

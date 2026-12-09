import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <h1>Sign in</h1>
      <section>
        <SignInForm />
      </section>
      <p>
        New here? <Link href="/sign-up">Create an account</Link>
      </p>
    </>
  );
}

import { AuthForm } from "@/app/auth-form";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; password?: string }>;
}) {
  const params = await searchParams;
  const notice =
    params.error === "invalid-auth-link"
      ? "That authentication link is expired, already used, or invalid."
      : params.error === "profile-unavailable"
        ? "Your profile is unavailable. Contact an administrator."
        : params.password === "updated"
          ? "Your password was updated. Sign in with the new password."
          : undefined;
  return <AuthForm mode="sign-in" notice={notice} />;
}

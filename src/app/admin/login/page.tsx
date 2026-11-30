import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { site } from "@/lib/site";
import { getActor } from "@/modules/auth/current";

export default async function LoginPage() {
  if (await getActor()) redirect("/admin");
  return (
    <main className="bg-ink flex min-h-dvh items-center justify-center p-5">
      <div className="panel w-full max-w-sm">
        <h1 className="display text-2xl">{site.name} admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}

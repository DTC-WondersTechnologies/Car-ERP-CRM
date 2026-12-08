import { AuthBrand } from "@/components/layout/auth-brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoUser } from "@/config/site";
import { getInitials } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lock Screen",
};

export default function SimpleLockScreenPage() {
  return (
    <div className="w-full max-w-sm space-y-6 text-center">
      <AuthBrand className="mx-auto" />
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
        {getInitials(demoUser.name)}
      </div>

      <div>
        <h1 className="text-lg font-semibold">{demoUser.name}</h1>
        <p className="text-sm text-muted-foreground">{demoUser.email}</p>
        <p className="text-sm text-muted-foreground">Your session is locked</p>
      </div>

      <div className="space-y-4">
        <Input label="Password" type="password" placeholder="Enter your password" />
        <Button className="w-full">Unlock</Button>
      </div>
    </div>
  );
}

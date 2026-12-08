import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { demoUser } from "@/config/site";
import { getInitials } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "User Profile",
};

export default function UserProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="User Profile" description="Manage your personal profile information." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="p-5 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
              {getInitials(demoUser.name)}
            </div>
            <h2 className="mt-3 text-lg font-semibold">{demoUser.name}</h2>
            <p className="text-sm text-muted-foreground">{demoUser.email}</p>
            <p className="mt-2 text-sm text-muted-foreground">{demoUser.role}</p>
            <Button variant="outline" className="mt-4 w-full">
              Change Avatar
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Bio &amp; Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" defaultValue={demoUser.name} />
              <Input label="Phone" defaultValue={demoUser.phone} />
            </div>
            <Input label="Email" type="email" defaultValue={demoUser.email} />
            <Input label="Role" defaultValue={demoUser.role} />
            <Input label="Location" defaultValue={demoUser.location} />
            <Input label="Bio" defaultValue={demoUser.bio} />
            <Button>Save Changes</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

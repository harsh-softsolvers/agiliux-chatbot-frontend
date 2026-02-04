"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUser } from "@/store/hooks";

export default function AccountPage() {
  const { userData } = useUser();

  return (
    <div className="space-y-8">
      {/* Account Information */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Information</h2>

        <div className="space-y-6">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={userData?.user.email || ""}
              disabled
              className="bg-gray-50"
            />
            <p className="text-xs text-gray-500">
              Contact support to change your email address
            </p>
          </div>

          {/* User ID */}
          {/* <div className="space-y-2">
            <Label htmlFor="userId" className="text-sm font-medium text-gray-700">
              User ID
            </Label>
            <Input
              id="userId"
              value={userData?.user. || ""}
              disabled
              className="bg-gray-50 font-mono text-sm"
            />
          </div> */}
        </div>
      </section>

      {/* Change Password */}
      <section className="pt-6 border-t border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword" className="text-sm font-medium text-gray-700">
              Current Password
            </Label>
            <Input id="currentPassword" type="password" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
              New Password
            </Label>
            <Input id="newPassword" type="password" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
              Confirm New Password
            </Label>
            <Input id="confirmPassword" type="password" />
          </div>

          <Button className="mt-4">Update Password</Button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="pt-6 border-t border-red-200">
        <h2 className="text-xl font-semibold text-red-600 mb-6">Danger Zone</h2>

        <div className="space-y-4">
          <div className="p-4 border border-red-200 rounded-lg bg-red-50">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Delete Account</h3>
            <p className="text-sm text-gray-600 mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <Button variant="destructive">Delete Account</Button>
          </div>
        </div>
      </section>
    </div>
  );
}

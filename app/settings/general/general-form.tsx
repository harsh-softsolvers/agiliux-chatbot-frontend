"use client";

import { useForm } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/store/hooks";

interface GeneralFormData {
  firstName: string;
  lastName: string;
  email: string;
  displayName: string;
}

export function GeneralForm() {
  const { userData } = useUser();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<GeneralFormData>({
    defaultValues: {
      firstName: userData?.user.firstName || "",
      lastName: userData?.user.lastName || "",
      email: userData?.user.email || "",
      displayName: userData?.user.firstName || "",
    },
  });

  const onSubmit = (data: GeneralFormData) => {
    console.log("Form submitted:", data);
    // TODO: Implement save logic
  };

  const initials = userData?.user.firstName
    ? `${userData.user.firstName.charAt(0)}${userData.user.lastName?.charAt(0) || ""}`
    : "U";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Profile Section */}
      <section>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* First Name */}
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
              First name
            </Label>
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10 shrink-0">
                <AvatarImage src={undefined} alt={userData?.user.firstName} />
                <AvatarFallback className="bg-gray-700 text-white text-sm font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <Input
                id="firstName"
                {...register("firstName")}
                className="flex-1 bg-gray-50"
              />
            </div>
          </div>

          {/* Last Name */}
          <div className="space-y-2">
            <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
              Last name
            </Label>
            <Input
              id="lastName"
              {...register("lastName")}
              className="bg-gray-50"
            />
          </div>
        </div>

        {/* Email */}
        <div className="mt-6 space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            {...register("email")}
            disabled
            className="bg-gray-200"
          />
        </div>

        {/* Display Name */}
        <div className="mt-6 space-y-2">
          <Label htmlFor="displayName" className="text-sm font-medium text-gray-700">
            What should Claude call you?
          </Label>
          <Input
            id="displayName"
            {...register("displayName", { required: "Display name is required" })}
          />
          {errors.displayName && (
            <p className="text-sm text-red-600">{errors.displayName.message}</p>
          )}
        </div>
      </section>

      {/* Save Button */}
      <div className="pt-6 border-t border-gray-200">
        <Button type="submit" className="px-6" disabled={!isDirty}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}

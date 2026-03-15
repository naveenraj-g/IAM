"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SignupFormSchema,
  TSignupFormSchema,
} from "@/modules/entities/schemas/auth";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "sonner";
import OauthButton from "./OauthButton";
import Link from "next/link";
import AuthSeparator from "./AuthSeparator";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { authClient } from "../../auth-client";

function Signup() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const form = useForm<TSignupFormSchema>({
    resolver: zodResolver(SignupFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rememberMe: true,
    },
  });
  const { isSubmitting } = form.formState;

  function handlePasswordVisibility() {
    setIsPasswordVisible((prev) => !prev);
  }

  async function handleSignup(values: TSignupFormSchema) {
    const res = await fetch("http://localhost:5000/api/auth/sign-up/email", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        password: values.password,
      }),
    });

    const data = await res.json();

    console.log(data);

    if (!res.ok) {
      toast.error(data.message ?? "Sign up failed");
      return;
    }

    // redirect browser after successful login
    const hostUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL!;
    const params = window.location.search;
    window.location.href = `${hostUrl}/api/auth/oauth2/authorize${params}`;
  }

  // Preserve OAuth query params when navigating between sign-in and sign-up
  const queryString =
    typeof window !== "undefined" ? window.location.search : "";

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign Up</CardTitle>
        <CardDescription>
          Enter your information to create an account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSignup)}>
            <FieldGroup>
              {/* name */}
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input
                      {...field}
                      id="name"
                      aria-invalid={fieldState.invalid}
                      placeholder="Name"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* email */}
              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      {...field}
                      id="email"
                      aria-invalid={fieldState.invalid}
                      placeholder="me@example.com"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* password */}
              <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        id="password"
                        aria-invalid={fieldState.invalid}
                        placeholder="Password"
                        autoComplete="off"
                        type={isPasswordVisible ? "text" : "password"}
                      />
                      <InputGroupAddon
                        align="inline-end"
                        className="cursor-pointer"
                        onClick={handlePasswordVisibility}
                      >
                        {isPasswordVisible ? <Eye /> : <EyeOff />}
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      Password must be at least 8 characters long
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="space-y-2.5">
                <Controller
                  control={form.control}
                  name="rememberMe"
                  render={({ field, fieldState }) => (
                    <Field>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="rememberme"
                          defaultChecked={field.value}
                          onCheckedChange={(checked) => {
                            field.onChange(checked);
                          }}
                        />
                        <FieldLabel
                          htmlFor="rememberme"
                          className="text-sm font-normal"
                        >
                          Remember me
                        </FieldLabel>
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <div className="grid gap-4">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" />
                        Create an account
                      </>
                    ) : (
                      "Create an account"
                    )}
                  </Button>
                  <Link
                    href="/auth/magic-link"
                    className={cn(
                      buttonVariants({ variant: "secondary" }),
                      "w-full",
                    )}
                  >
                    <Mail /> Sign in with Magic Link
                  </Link>
                </div>
              </div>

              <AuthSeparator />

              <div className="flex items-center justify-between gap-4">
                <OauthButton
                  oauthName="google"
                  label="Google"
                  isFormSubmitting={isSubmitting}
                />
                <OauthButton
                  oauthName="github"
                  label="GitHub"
                  isFormSubmitting={isSubmitting}
                />
              </div>
            </FieldGroup>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="text-muted-foreground mx-auto flex w-fit items-center gap-1.5 text-sm">
        {"Already have an account?"}
        <Link
          href={`/auth/sign-in${queryString}`}
          className="text-foreground underline underline-offset-2"
        >
          Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}

export default Signup;

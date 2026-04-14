"use client";
import { z } from "zod";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/firebase/client";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { signIn, signUp } from "@/lib/actions/auth.action";
import FormField from "./FormField";

type FormType = "sign-in" | "sign-up";

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type === "sign-up" ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getFirebaseAuthMessage = (error: unknown) => {
  if (!(error instanceof FirebaseError)) {
    return "Unable to continue. Please try again.";
  }

  switch (error.code) {
    case "auth/invalid-credential":
      return "Invalid email or password. Try again or reset your password.";
    case "auth/user-disabled":
      return "This account has been disabled. Contact support.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/email-already-in-use":
      return "This email is already in use. Please sign in instead.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    default:
      return error.message || "Authentication failed. Please try again.";
  }
};

const AuthForm = ({ type }: { type: FormType }) => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      if (type === "sign-up") {
        const { name, password } = data;
        const email = normalizeEmail(data.email);

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        const result = await signUp({
          uid: userCredential.user.uid,
          name: name!,
          email,
          password,
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success("Account created successfully. Please sign in.");
        router.push("/sign-in");
      } else {
        const { password } = data;
        const email = normalizeEmail(data.email);

        const userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        const idToken = await userCredential.user.getIdToken();
        if (!idToken) {
          toast.error("Sign in Failed. Please try again.");
          return;
        }

        const signInResult = await signIn({
          email,
          idToken,
        });

        if (signInResult?.success === false) {
          toast.error(signInResult.message);
          return;
        }

        toast.success("Signed in successfully.");
        router.push("/");
      }
    } catch (error) {
      toast.error(getFirebaseAuthMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const email = normalizeEmail(form.getValues("email") || "");
    const emailValidation = z.string().email().safeParse(email);

    if (!emailValidation.success) {
      toast.error("Enter your account email first, then click Forgot password.");
      return;
    }

    setIsSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset email sent. Please check your inbox.");
    } catch (error) {
      toast.error(getFirebaseAuthMessage(error));
    } finally {
      setIsSendingReset(false);
    }
  };

  const isSignIn = type === "sign-in";
  const title = isSignIn ? "Welcome Back" : "Create Your Account";
  const subtitle = isSignIn
    ? "Sign in to continue your interview practice"
    : "Create your account to start practicing with AI";

  return (
    <section className="relative w-full overflow-hidden rounded-3xl border border-border/70 bg-card/90 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-indigo-400 to-emerald-400" />
      <div className="pointer-events-none absolute -right-20 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />

      <div className="relative flex flex-col gap-8 px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex items-center justify-center gap-3">
          <Image
            src="/logo.png"
            alt="Cogniview Logo"
            height={32}
            width={38}
            className="h-auto w-auto"
          />
          <h2 className="bg-gradient-to-r from-primary via-indigo-300 to-blue-200 bg-clip-text text-3xl font-semibold tracking-tight text-transparent">
            Cogniview
          </h2>
        </div>

        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          <p className="mx-auto max-w-sm text-sm text-muted-foreground sm:text-base">{subtitle}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {!isSignIn && (
              <FormField
                control={form.control}
                name="name"
                label="Full Name"
                placeholder="Enter your full name"
                type="text"
              />
            )}

            <FormField
              control={form.control}
              name="email"
              label="Email Address"
              placeholder="Enter your email address"
              type="email"
            />

            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder={isSignIn ? "Enter your password" : "Create a secure password"}
              type="password"
            />

            {isSignIn && (
              <div className="-mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isSendingReset || isSubmitting}
                  className="text-xs font-medium text-primary transition-colors hover:text-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSendingReset ? "Sending reset email..." : "Forgot password?"}
                </button>
              </div>
            )}

            <Button
              type="submit"
              variant="gradient"
              disabled={isSubmitting || isSendingReset}
              className="h-12 w-full rounded-xl text-base font-semibold shadow-lg shadow-primary/30 transition-all duration-200 hover:-translate-y-0.5"
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isSignIn ? "Sign In" : "Create Account"}
              {!isSubmitting && <ArrowRight className="size-4" />}
            </Button>
          </form>
        </Form>

        <div className="border-t border-border/70 pt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}
            <Link
              href={!isSignIn ? "/sign-in" : "/sign-up"}
              className="ml-2 font-semibold text-primary transition-colors hover:text-primary/80"
            >
              {!isSignIn ? "Sign In" : "Sign Up"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default AuthForm;

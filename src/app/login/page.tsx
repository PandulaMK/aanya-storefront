"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: fullName.trim() } },
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg("Account created! You can now sign in.");
        setIsSignUp(false);
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    // Automatic role redirect based on admin credentials
    if (data.user?.email?.toLowerCase() === ADMIN_EMAIL) {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAF5ED]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white border border-[#E5DDD0] rounded-2xl p-8 space-y-4 shadow-sm"
      >
        <div className="text-center">
          <span className="font-serif text-3xl text-[#C59B4B] font-semibold lowercase">aanya</span>
          <h1 className="font-serif text-xl font-semibold text-[#3A1215] mt-1">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="text-xs text-[#1E1412]/60 mt-1">
            {isSignUp ? "Join Aanya Herbal Care for faster checkout" : "Sign in to your Aanya account"}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>
        )}
        {infoMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {infoMsg}
          </div>
        )}

        {isSignUp && (
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm"
          />
        )}

        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm"
        />

        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-[#E5DDD0] rounded-lg px-3.5 py-2.5 text-sm"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-[#3A1215] text-white text-sm font-semibold hover:bg-[#290c0e] disabled:opacity-60"
        >
          {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
        </button>

        <button
          type="button"
          onClick={() => {
            setIsSignUp(!isSignUp);
            setErrorMsg("");
          }}
          className="w-full text-center text-xs text-[#3A1215] font-medium hover:underline"
        >
          {isSignUp ? "Already have an account? Sign In" : "New to Aanya? Create an Account"}
        </button>

        <Link href="/" className="block text-center text-xs text-[#1E1412]/60 hover:text-[#3A1215]">
          ← Back to Storefront
        </Link>
      </form>
    </div>
  );
}
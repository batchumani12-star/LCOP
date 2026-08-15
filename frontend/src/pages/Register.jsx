import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { register: signUp } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(data) {
    try {
      await signUp(data);
      toast.success("Account created");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <h1 className="font-display text-3xl text-ink mb-8">Create your account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input placeholder="Full name" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("name", { required: true })} />
        {errors.name && <p className="text-xs text-wine">Name is required.</p>}
        <input placeholder="Email" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("email", { required: true })} />
        {errors.email && <p className="text-xs text-wine">Email is required.</p>}
        <input placeholder="Phone" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("phone")} />
        <input type="password" placeholder="Password" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("password", { required: true, minLength: 6 })} />
        {errors.password && <p className="text-xs text-wine">Password must be at least 6 characters.</p>}
        <button disabled={isSubmitting} className="w-full bg-wine text-parchment text-sm py-3 rounded-sm">Create account</button>
      </form>
      <p className="text-sm text-charcoal mt-4">Already have an account? <Link to="/login" className="text-wine">Log in</Link></p>
    </div>
  );
}

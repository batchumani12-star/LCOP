import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(data) {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-16">
      <h1 className="font-display text-3xl text-ink mb-2">Log in</h1>
      <p className="text-sm text-charcoal mb-8">Demo admin: admin@example.com / Admin@123 · Demo customer: user@example.com / User@123</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input placeholder="Email" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("email", { required: true })} />
          {errors.email && <p className="text-xs text-wine mt-1">Email is required.</p>}
        </div>
        <div>
          <input type="password" placeholder="Password" className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" {...register("password", { required: true })} />
          {errors.password && <p className="text-xs text-wine mt-1">Password is required.</p>}
        </div>
        <button disabled={isSubmitting} className="w-full bg-wine text-parchment text-sm py-3 rounded-sm">Log in</button>
      </form>
      <p className="text-sm text-charcoal mt-4">No account? <Link to="/register" className="text-wine">Register</Link></p>
    </div>
  );
}

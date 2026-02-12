import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">Login</h2>
          <p className="mt-2 text-center text-sm text-gray-700">
            Access your accident dashboard
          </p>
        </div>
        
        <LoginForm />

        <div className="text-center text-sm">
          <span className="text-gray-700">Don't have an account? </span>
          <Link href="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { RegisterForm } from "@/components/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">Register</h2>
          <p className="mt-2 text-center text-sm text-gray-700">
            Create an account to access the dashboard
          </p>
        </div>
        
        <RegisterForm />

        <div className="text-center text-sm">
          <span className="text-gray-700">Already have an account? </span>
          <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

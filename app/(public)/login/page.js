import { Suspense } from 'react';
import AuthForm from '@/components/AuthForm';
import { signupMode } from '@/lib/server/auth';

export const metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic'; // reads SIGNUP_CODE / SIGNUP at request time

export default function Login() {
  return (
    <div className="view login-page">
      <section className="lg-card">
        <Suspense><AuthForm signup={signupMode()} /></Suspense>
      </section>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { LoginForm } from '@/components/studio-ui';
import { Logo } from '@/components/Logo';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await isAdmin()) redirect('/studio');
  return (
    <main className="login-wrap">
      <Logo />
      <LoginForm />
    </main>
  );
}

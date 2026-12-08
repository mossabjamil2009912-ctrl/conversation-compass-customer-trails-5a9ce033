import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { AccessLogin } from '@/components/AccessLogin';
import { Dashboard } from '@/routes/index';
import { logoutAccess } from '@/lib/quote-access.functions';
import { forgetAdmin, rememberAccess } from '@/lib/remembered-admin';

export const Route = createFileRoute('/engineers')({
  head: () => ({ meta: [
    { title: 'ACTES — بوابة إدارة المهندسين' },
    { name: 'description', content: 'بوابة المهندسين في الخدمات والدعم الفني لإدارة المهندسين المعتمدين وطلبات التسجيل.' },
    { property: 'og:title', content: 'ACTES — بوابة إدارة المهندسين' },
    { property: 'og:description', content: 'إدارة ملفات المهندسين المعتمدين وطلبات التسجيل لدى أكتس.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Engineers,
});

function Engineers() {
  const [pw, setPw] = useState<string | null>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const logout = useServerFn(logoutAccess);
  if (pw === null) return <AccessLogin directTitle="بوابة المهندسين" onOk={(mode, password) => {
    if (mode !== 'admin') return;
    qc.clear();
    rememberAccess(mode, password);
    setPw(password);
  }} />;
  return <Dashboard pw={pw} section="service" area="engineers"
    onBack={() => { void navigate({ to: '/' }); }}
    onLogout={() => { void logout().then(() => { forgetAdmin(); qc.clear(); setPw(null); }); }} />;
}
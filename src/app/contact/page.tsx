import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { ContactForm } from '@/features/contact/contact-form';

export const metadata: Metadata = {
  title: 'ارتباط با ما',
  description: 'ارتباط با پشتیبانی و تیم دیوار.',
};

export default function ContactPage() {
  return (
    <AppShell variant="minimal" footer>
      <main id="main-content" className="contact-main">
        <div className="container">
          <h1 className="contact-title">ارتباط با ما</h1>
          <ContactForm />
        </div>
      </main>
    </AppShell>
  );
}

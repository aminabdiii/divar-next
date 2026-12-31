import type { Metadata } from 'next';
import { Smartphone, TabletSmartphone } from 'lucide-react';

import { AppShell } from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: 'دریافت برنامه دیوار',
  description: 'برنامهٔ دیوار را روی گوشی خود نصب کنید، کالای موردنظرتان را پیدا کنید یا آگهی رایگان ثبت کنید.',
};

const APP_BADGES = [
  { src: '/images/main/bazar.svg', alt: 'دریافت از کافه بازار' },
  { src: '/images/main/google_play.svg', alt: 'دریافت از گوگل پلی' },
  { src: '/images/main/sib_app.svg', alt: 'دریافت از سیب‌اپ' },
  { src: '/images/main/sibche.svg', alt: 'دریافت از سیبچه' },
  { src: '/images/main/sib_irani.svg', alt: 'دریافت از سیب ایرانی' },
  { src: '/images/main/i_apps.svg', alt: 'دریافت از اپ‌استور' },
];

export default function DownloadPage() {
  return (
    <AppShell variant="account" footer>
      <main id="main-content" className="download-main">
        <div className="container">
          <div className="download-layout">
            <div className="download-intro">
              <h2 className="download-subtitle">جستجو در میان هزاران آگهی</h2>
              <h1 className="download-title">دریافت برنامهٔ دیوار</h1>
              <h2 className="download-second-subtitle">
                برنامه را در گوشی خود نصب کنید، کالای موردنظرتان را پیدا کنید یا آگهی رایگان ثبت کنید.
              </h2>
              <p className="download-paragraph">
                با توجه به حذف ناگهانی و بدون اخطار شیپور از گوگل‌پلی به دلیل تحریم در حمایت از دوستان‌مان،
                دیوار را به صورت موقت از حالت انتشار خارج کردیم تا این کسب‌وکار تا حدی از آسیب‌های رقابتی
                ناشی از عدم حضور در گوگل‌پلی دور بماند. به این صورت که کاربرانی که دیوار را در گوشی خود نصب
                نداشته باشند آن را در فروشگاه گوگل‌پلی نخواهند یافت. در این مسیر همراه دوستان‌مان در شیپور
                هستیم.
              </p>
              <div className="download-apps">
                <div className="download-apps__platforms" aria-hidden="true">
                  <Smartphone size={30} />
                  <TabletSmartphone size={30} />
                </div>
                <div className="download-apps__badges">
                  {APP_BADGES.map((badge) => (
                    <span key={badge.src} className="download-app-badge" title={badge.alt}>
                      <img src={badge.src} alt={badge.alt} height={48} loading="lazy" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="download-visual">
              <img src="/images/main/mobile.svg" alt="" width={420} height={520} />
            </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

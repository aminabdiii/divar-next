import type { Metadata } from 'next';
import { Clock3, MessageCircle, Search, ShieldCheck } from 'lucide-react';

import { SiteFooter } from '@/components/layout/site-footer';
import { TrustBadges } from '@/components/layout/trust-badges';
import { SITE_DESCRIPTION } from '@/config/site';
import { HomeCategories } from '@/features/home/home-categories';
import { HomeCities } from '@/features/home/home-cities';
import { HomeHeader } from '@/features/home/home-header';
import { HomeShowcase } from '@/features/home/home-showcase';

export const metadata: Metadata = {
  title: { absolute: 'دیوار | پایگاه خرید و فروش بی‌واسطه' },
  description: SITE_DESCRIPTION,
};

const STEPS = [
  {
    icon: Search,
    title: 'شهر و دسته‌ات را انتخاب کن',
    text: 'از میان دسته‌های متنوع، نزدیک‌ترین گزینه به چیزی که می‌خواهی را پیدا کن.',
  },
  {
    icon: MessageCircle,
    title: 'مستقیم با فروشنده حرف بزن',
    text: 'بدون واسطه سؤال بپرس، جزئیات را ببین و برای خرید مطمئن‌تر تصمیم بگیر.',
  },
  {
    icon: Clock3,
    title: 'در چند دقیقه آگهی بگذار',
    text: 'عکس بگیر، توضیح بنویس و آگهیت را رایگان در دسترس خریداران شهرت قرار بده.',
  },
];

const PROOF = ['ثبت آگهی رایگان', 'ارتباط مستقیم خریدار و فروشنده', 'جستجو در سراسر ایران'];

export default function HomePage() {
  return (
    <div className="home-page">
      <HomeHeader />

      <main id="main-content">
        <section className="home-hero" aria-labelledby="home-hero-title">
          <div className="container home-hero__grid">
            <div className="home-hero__copy">
              <span className="eyebrow">بازار بی‌واسطهٔ ایران</span>
              <h1 id="home-hero-title" className="home-hero__title">
                هر چیزی که می‌خواهی،
                <span> همین نزدیکی‌هاست.</span>
              </h1>
              <p className="home-hero__lead">
                شهرت را انتخاب کن و میان آگهی‌های خرید و فروش، خدمات و استخدام بگرد؛ یا اگر چیزی برای
                فروش داری، چند عکس خوب بگیر و آگهیت را بچسبان به دیوار.
              </p>

              <HomeCities />

              <ul className="home-hero__proof" aria-label="مزیت‌های دیوار">
                {PROOF.map((item) => (
                  <li key={item}>
                    <ShieldCheck size={16} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <HomeShowcase />
          </div>
        </section>

        <HomeCategories />

        <section className="home-how" aria-labelledby="home-how-title">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">راهنمای سریع</span>
                <h2 id="home-how-title" className="section-head__title">
                  خرید و فروش در سه قدم ساده
                </h2>
                <p className="section-head__lead">
                  نه کمیسیون، نه واسطه. فقط یک بازار روشن که خریدار و فروشنده را مستقیم به هم می‌رساند.
                </p>
              </div>
            </div>

            <ol className="home-steps">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="home-step">
                    <span className="home-step__number">{(index + 1).toLocaleString('fa-IR')}</span>
                    <span className="home-step__icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="home-trust" aria-labelledby="home-trust-title">
          <div className="container home-trust__inner">
            <div className="home-trust__copy">
              <span className="eyebrow">اعتماد و امنیت</span>
              <h2 id="home-trust-title">کنار هم، با خیال راحت</h2>
              <p>
                دیوار با نمادهای اعتماد و تیم پشتیبانی همراه شماست تا تجربه‌ای امن و شفاف از خرید و
                فروش داشته باشید.
              </p>
            </div>
            <TrustBadges className="trust-badges--home" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

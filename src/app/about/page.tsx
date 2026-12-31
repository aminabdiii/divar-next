import type { Metadata } from 'next';
import Link from 'next/link';

import { AppShell } from '@/components/layout/app-shell';
import { LocationMap } from '@/components/map/location-map';
import { ABOUT_MAP_POINT } from '@/config/site';

export const metadata: Metadata = {
  title: 'درباره دیوار',
  description:
    'دیوار از ۲۱ تیر ۱۳۹۱ با هدف خرید و فروش بدون واسطهٔ آنلاین آغاز به کار کرد. با همکاران تجاری، فرصت‌های شغلی و راه‌های ارتباط با دیوار آشنا شوید.',
};

const PARTNERS = [
  {
    image: '/images/main/partners_1.svg',
    title: 'کارنامه',
    description:
      'کارنامه با هدف خلق تجربه کاربری بهتر در خرید و فروش خودرو و به عنوان یک سرویس مکمل دیوار، با ارائه سرویس‌های کارشناسی خودرو در محل و فروش سفارشی آغاز به کار کرد.',
  },
  {
    image: '/images/main/partners_2.svg',
    title: 'کارنامه',
    description:
      'کارنامه با هدف خلق تجربه کاربری بهتر در خرید و فروش خودرو و به عنوان یک سرویس مکمل دیوار، با ارائه سرویس‌های کارشناسی خودرو در محل و فروش سفارشی آغاز به کار کرد.',
  },
];

export default function AboutPage() {
  return (
    <AppShell variant="account" footer>
      <main id="main-content" className="about-main">
        <div className="container">
          <section className="about-intro" aria-labelledby="about-title">
            <div className="about-intro__text">
              <h1 id="about-title">درباره دیوار</h1>
              <p>
                دیوار از ۲۱ تیر ۱۳۹۱ با هدف خرید و فروش بدون واسطهٔ آنلاین آغاز به کار کرد. امتیاز برند دیوار
                توسط شرکت «آگه پردازان هوشمند» (سهامی خاص) در تمامی مراجع قانونی ثبت شده است.
              </p>
            </div>
            <div className="about-intro__visual" aria-hidden="true" />
          </section>

          <section className="about-partners" id="partners" aria-labelledby="partners-title">
            <h2 id="partners-title" className="about-section-title">
              همکاران تجاری دیوار
            </h2>
            <div className="about-partners__grid">
              {PARTNERS.map((partner, index) => (
                <article key={index} className="about-partner">
                  <img src={partner.image} alt="" width={48} height={48} />
                  <h3>{partner.title}</h3>
                  <p>{partner.description}</p>
                </article>
              ))}
            </div>
            <Link className="about-link" href="/support">
              بیشتر بخوانید
            </Link>
          </section>

          <section className="about-section about-jobs" id="jobs" aria-labelledby="jobs-title">
            <h2 id="jobs-title" className="about-section-title">
              فرصت‌های شغلی
            </h2>
            <p>
              اینجا دیوار است؛ جایی برای رشد، یادگیری و خلق ایده‌های جدید. اینجا در کنار هم برای چالش‌ها
              راه‌حل پیدا می‌کنیم، تجربه کسب می‌کنیم و بر سبک زندگی میلیون‌ها نفر تاثیر می‌گذاریم. برای
              پیوستن به دیوار، می‌توانید موقعیت شغلی متناسب با توانمندی‌های خود را در این صفحه پیدا کرده و
              برای همکاری اقدام کنید.
            </p>
            <span className="about-link about-link--static">همه فرصت های شغلی</span>
          </section>

          <section className="about-section about-contact" aria-labelledby="contact-title">
            <h2 id="contact-title" className="about-section-title">
              ارتباط با دیوار
            </h2>
            <p>
              مشکلات دیوار، انتقاد و پیشنهاد خود را با پشتیبانی دیوار در میان بگذارید. همچنین در صورت ایجاد
              مزاحمت برای شما، اطلاعات تماس پلیس فتای محل سکونت خود را از سایت پلیس فتا دریافت و موضوع را از
              آن راه پیگیری کنید.
            </p>
            <div className="about-contact__links">
              <Link href="/support">ارتباط با پشتیبانی</Link>
              <a href="https://cyberpolice.ir/" target="_blank" rel="noopener noreferrer">
                سایت پلیس فتا
              </a>
            </div>
            <div className="about-contact__details">
              <p>شمارهٔ تماس پشتیبانی: ۷۹۴۵۸۰۰۰-۰۲۱</p>
              <p>آدرس پستی: تهران، سعادت‌آباد، خیابان فرهنگ، کوچه پیوند ۲، پلاک ۸، طبقهٔ سوم</p>
              <p>صندوق پستی: ۴۸۳۱۱-۱۹۹۷۷</p>
            </div>
            <p className="about-contact__notice">
              تیم‌های فنی ما در این آدرس اقامت دارند، ولی متأسفانه توان میزبانی مراجعان حضوری را نداریم.
            </p>
            <LocationMap
              center={ABOUT_MAP_POINT}
              mode="view"
              className="about-map"
              ariaLabel="موقعیت دفتر دیوار روی نقشه"
            />
          </section>
        </div>
      </main>
    </AppShell>
  );
}

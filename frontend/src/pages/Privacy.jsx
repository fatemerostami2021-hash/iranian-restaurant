// /privacy — trilingual privacy & cookie policy (fa / ar / en)
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { openCookieSettings } from '../lib/consent';

const CONTENT = {
  en: {
    title: 'Privacy & Cookie Policy',
    updated: 'Last updated: 5 November 2026',
    button: 'Cookie settings',
    sections: [
      {
        h: 'Who we are',
        p: [
          'This website belongs to Kabab Dagh Nan Dagh, an Iranian restaurant in Doha, Qatar. You can reach us at any time through the Contact page.',
        ],
      },
      {
        h: 'Information you give us',
        p: [
          'When you create an account, sign in with Google, place an order, make a reservation or apply for a job, we receive the details you enter, such as your name, phone number, email, address and order details. We use them only to provide the service you asked for.',
        ],
      },
      {
        h: 'Cookies and local storage',
        p: [
          'Strictly necessary: we store your language, theme, cart and sign-in on your device so the site works. These are always on.',
          'Analytics: with your permission only, we use Google Analytics to see which pages are visited. Nothing is loaded from Google Analytics until you accept.',
          'Marketing: we do not use marketing cookies at the moment.',
          'You can change your choice at any time with the button below.',
        ],
      },
      {
        h: 'Other services',
        p: [
          'The site uses Google (sign-in, fonts and, if you accept, analytics) and Cloudflare (security and delivery). If you follow a link to a delivery partner, their own privacy policy applies.',
        ],
      },
      {
        h: 'Your choices',
        p: [
          'You can change your cookie settings at any time. To ask about the data we hold about you, or to have it deleted, contact us through the Contact page.',
        ],
      },
    ],
  },
  fa: {
    title: 'سیاست حریم خصوصی و کوکی‌ها',
    updated: 'آخرین به‌روزرسانی: ۱۴ آبان ۱۴۰۵',
    button: 'تنظیمات کوکی',
    sections: [
      {
        h: 'ما کی هستیم',
        p: [
          'این وب‌سایت متعلق به رستوران ایرانی «کباب داغ نان داغ» در دوحه قطر است. هر زمان می‌توانید از صفحه تماس با ما در ارتباط باشید.',
        ],
      },
      {
        h: 'اطلاعاتی که شما به ما می‌دهید',
        p: [
          'وقتی حساب می‌سازید، با گوگل وارد می‌شوید، سفارش یا رزرو ثبت می‌کنید یا برای شغل درخواست می‌دهید، اطلاعاتی را که وارد می‌کنید دریافت می‌کنیم؛ مثل نام، شماره تلفن، ایمیل، آدرس و جزئیات سفارش. فقط برای ارائه همان خدمتی که خواسته‌اید از آن‌ها استفاده می‌کنیم.',
        ],
      },
      {
        h: 'کوکی‌ها و حافظه مرورگر',
        p: [
          'ضروری: زبان، تم، سبد خرید و ورود شما برای کار کردن سایت روی دستگاه‌تان ذخیره می‌شود. این‌ها همیشه فعال‌اند.',
          'تحلیلی: فقط با اجازه شما از Google Analytics استفاده می‌کنیم تا ببینیم کدام صفحه‌ها بازدید می‌شوند. تا وقتی نپذیرید، چیزی از Google Analytics لود نمی‌شود.',
          'بازاریابی: فعلاً از کوکی بازاریابی استفاده نمی‌کنیم.',
          'با دکمه زیر هر زمان می‌توانید انتخابتان را تغییر دهید.',
        ],
      },
      {
        h: 'سرویس‌های دیگر',
        p: [
          'سایت از گوگل (ورود، فونت و در صورت پذیرش، آنالیتیکس) و Cloudflare (امنیت و ارسال محتوا) استفاده می‌کند. اگر روی لینک یکی از شرکای ارسال سفارش بروید، سیاست حریم خصوصی خود آن‌ها اعمال می‌شود.',
        ],
      },
      {
        h: 'انتخاب‌های شما',
        p: [
          'هر زمان می‌توانید تنظیمات کوکی را عوض کنید. برای پرسش درباره داده‌هایی که از شما داریم یا درخواست حذف آن‌ها، از صفحه تماس با ما پیام بدهید.',
        ],
      },
    ],
  },
  ar: {
    title: 'سياسة الخصوصية وملفات تعريف الارتباط',
    updated: 'آخر تحديث: 5 نوفمبر 2026',
    button: 'إعدادات ملفات تعريف الارتباط',
    sections: [
      {
        h: 'من نحن',
        p: [
          'هذا الموقع يخص مطعم «كباب داغ نان داغ» الإيراني في الدوحة، قطر. يمكنك التواصل معنا في أي وقت عبر صفحة اتصل بنا.',
        ],
      },
      {
        h: 'المعلومات التي تقدمها لنا',
        p: [
          'عند إنشاء حساب أو تسجيل الدخول عبر Google أو تقديم طلب أو حجز أو التقدم لوظيفة، نستلم البيانات التي تدخلها مثل الاسم ورقم الهاتف والبريد الإلكتروني والعنوان وتفاصيل الطلب. نستخدمها فقط لتقديم الخدمة التي طلبتها.',
        ],
      },
      {
        h: 'ملفات تعريف الارتباط والتخزين المحلي',
        p: [
          'الضرورية: نحفظ اللغة والمظهر وسلة الطلبات وتسجيل الدخول على جهازك حتى يعمل الموقع. وهي مفعّلة دائماً.',
          'التحليلات: بإذنك فقط نستخدم Google Analytics لمعرفة الصفحات التي تُزار. لا يتم تحميل أي شيء من Google Analytics قبل موافقتك.',
          'التسويق: لا نستخدم ملفات تعريف ارتباط تسويقية حالياً.',
          'يمكنك تغيير اختيارك في أي وقت بالزر أدناه.',
        ],
      },
      {
        h: 'خدمات أخرى',
        p: [
          'يستخدم الموقع Google (تسجيل الدخول والخطوط، والتحليلات إذا وافقت) وCloudflare (الأمان وتوصيل المحتوى). إذا انتقلت إلى رابط أحد شركاء التوصيل فتسري سياسة الخصوصية الخاصة بهم.',
        ],
      },
      {
        h: 'خياراتك',
        p: [
          'يمكنك تغيير إعدادات ملفات تعريف الارتباط في أي وقت. للاستفسار عن بياناتك لدينا أو لطلب حذفها، تواصل معنا عبر صفحة اتصل بنا.',
        ],
      },
    ],
  },
};

export default function Privacy() {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const c = CONTENT[lang] || CONTENT.en;
  const dir = lang === 'fa' || lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <main dir={dir} className="max-w-3xl mx-auto px-4 py-10 sm:py-14 text-text-light dark:text-text-dark">
      <Helmet>
        <title>{c.title}</title>
      </Helmet>

      <h1 className="text-2xl sm:text-3xl font-black text-primary dark:text-primary-golden mb-2">
        {c.title}
      </h1>
      <p className="text-sm text-text-muted mb-8">{c.updated}</p>

      {c.sections.map((s) => (
        <section key={s.h} className="mb-7">
          <h2 className="text-lg font-bold mb-2">{s.h}</h2>
          {s.p.map((line) => (
            <p key={line} className="leading-relaxed mb-2 text-[15px]">
              {line}
            </p>
          ))}
        </section>
      ))}

      <button
        type="button"
        onClick={openCookieSettings}
        className="mt-2 min-h-[44px] bg-[#FFD700] text-black font-bold px-6 py-3 rounded-xl hover:bg-[#FFC700] transition"
      >
        {c.button}
      </button>
    </main>
  );
}

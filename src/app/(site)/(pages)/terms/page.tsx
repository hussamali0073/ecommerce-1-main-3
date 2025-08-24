import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "الشروط والأحكام",
};

const PrivacyPage = () => {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl pt-40">
      <h1 className="text-3xl font-bold mb-8 text-center">الشروط والأحكام</h1>

      <div className="space-y-8 text-right">
        <section className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">الشروط</h2>
          <p className="text-gray-700 leading-relaxed">
            قد تتغير الشروط والأحكام الخاصة بشراء المنتجات عبر الإنترنت من وقت
            لآخر، وفي حال حدوث ذلك سوف نقوم بنشر الشروط والاحكام الجديدة بالموقع
            الإلكتروني.
          </p>
          <p className="text-gray-700 leading-relaxed mt-4">
            في حال عدم الموافقة على الشروط والاحكام التي تم تعديلها للشراء عبر
            الإنترنت فبإمكانك عدم تقديم أي طلبات أخرى.
          </p>
        </section>

        <section className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">القانون المطبق</h2>
          <p className="text-gray-700 leading-relaxed">
            جميع الشروط والأحكام تخضع لقانون دولة الكويت وتكون للمحاكم الكويتية
            الاختصاص القضائي الحصري للفصل في أي خلاف أو نزاع ينشأ بين الطرفين
            فيما يتعلق بالشروط والأحكام.
          </p>
          <p className="text-gray-700 leading-relaxed mt-4">
            في حال وجود خطأ في أي شرط من الشروط والأحكام بموجب القانون، فإنه
            تعتبر بقية البنود والشروط قابلة للتطبيق.
          </p>
        </section>

        <section className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">سياسة الإلغاء</h2>
          <p className="text-gray-700 leading-relaxed">
            في حال إلغاء الطلب من قبل العميل خلال 48 ساعة أو أكثر من وقت الطلب
            فسوف نقوم برد المبلغ المدفوع بشكل كامل وإضافته إلى المحفظة الخاصة بك
            بشرط ان لا تتجاوز مده الالغاء 14 يوم ولايحق للعميل طلب الغاء بعد هذه
            المده الاسترجاع.
          </p>
        </section>

        <section className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">سياسة التوصيل</h2>
          <p className="text-gray-700 leading-relaxed">
            يرجى العلم باننا نبذل قصارى جهدنا لوصول الطلب اليك باسرع وقت من خلال
            فريقنا او من خلال شركه توصيل على أن يكون توصيل طلبكم خلال ساعة كحد
            اقصى، في حال اختار العميل 45 دقيقة.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPage;

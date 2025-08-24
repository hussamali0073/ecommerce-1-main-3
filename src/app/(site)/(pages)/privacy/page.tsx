import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
};

const TermsPage = () => {
  return (
    <>
      <div className="container mx-auto px-4 py-12 max-w-4xl pt-40">
        <h1 className="text-3xl font-bold mb-8 text-center">سياسة الخصوصية</h1>

        <div className="space-y-8 text-right">
          <section className="bg-white p-6 rounded-lg shadow-sm">
            <p className="text-gray-700 leading-relaxed">
              نحنُ نقوم باستخدام تقنيات متقدمة جداً للحفاظ على خصوصية بياناتك
              ومنعها من الضياع أو السرقة أو القرصنة، حيث أننا لا نقوم إطلاقًا
              ببيع هذه البيانات ولكن قد يتم مشاركة بعض المعلومات الضرورية مع طرف
              ثالث لغرض تحسين تجربة استخدامك لخدماتنا، والأهداف التي نقوم بجمع
              هذه البيانات لها هي أهداف إحصائية وتسويقية لا غير
            </p>
          </section>

          <section className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              الشروط والأحكام العامة
            </h2>
            <p className="text-gray-700 leading-relaxed">
              تشكل هذه الشروط والأحكام إتفاقية ملزمة قانوناً تم إبرامها بينك،
              سواء شخصياً أو بالنيابة عن كيانك أنت توافق على أنه من خلال الدخول
              إلى الموقع، أنك قرأت وفهمت وتوافق على الالتزام بكل هذه الشروط
              والأحكام. إذا كنت لا توافق على كل هذه الشروط والأحكام، فأنت ممنوع
              بكل صراحة من استخدام الموقع ويجب عليك التوقف عن الاستخدام على
              الفور.
            </p>
          </section>

          <section className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              تأكيدات وضمانات المستخدم
            </h2>
            <p className="text-gray-700 mb-4">
              باستخدام الموقع، أنت تقر وتضمن ما يلي:
            </p>
            <ul className="list-disc list-inside space-y-3 text-gray-700 mr-4">
              <li>
                ستكون جميع معلومات التسجيل التي تقدمها صحيحة ودقيقة وحديثة
                وكاملة.
              </li>
              <li>
                ستحافظ على دقة هذه المعلومات وتحديث معلومات التسجيل على الفور
                عند الضرورة.
              </li>
              <li>
                لديك الأهلية القانونية وتوافق على الامتثال لشروط الاستخدام هذه.
              </li>
              <li>
                أنت لست أقل من 18 عاماً، ولست قاصراً في الولاية القضائية التي
                تقيم فيها أو إذا كنت قاصراً، فيجب أن تكون قد حصلت على إذن من
                الوالدين لاستخدام الموقع.
              </li>
              <li>
                لن تتمكن من الوصول إلى الموقع من خلال وسائل آلية أو غير بشرية،
                سواء من خلال برنامج روبوت أو برنامج نصي أو غير ذلك.
              </li>
              <li>
                لن تستخدم الموقع لأي غرض غير قانوني أو غير مصرح به، كما يجب أن
                لا ينتهك استخدامك للموقع أي قانون أو لائحة معمول بها.
              </li>
            </ul>
          </section>

          <section className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">مخالفة الشروط</h2>
            <p className="text-gray-700 leading-relaxed">
              إذا قمت بتقديم أي معلومات غير صحيحة أو غير دقيقة أو غير حديثة أو
              غير كاملة، فلدينا الحق في تعليق حسابك أو إنهائه ورفض أي أو كل
              الاستخدامات الحالية أو المستقبلية للموقع (أو أي قسم منه)
            </p>
          </section>

          <section className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              أهلية المستخدم القانونية
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>
                يقر المستخدم بأنه ذا أهلية قانونية معتبرة شرعاً ونظاماً للتعامل
                مع المتجر، أو أن عمره لا يقل عن 18 عاماً.
              </p>
              <p>
                يوافق المستخدم بأنه في حال مخالفته لهذه المادة، فإنه يتحمّل
                تبعات هذه المخالفة أمام الغير.
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default TermsPage;

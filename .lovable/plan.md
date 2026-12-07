# إشعارات رسائل الدعم الفني للعميل

## الهدف
عندما يرد فريق الدعم على العميل وهو ليس داخل نافذة محادثة الدعم:
1. **داخل التطبيق** (التطبيق مفتوح): يظهر تنبيه منبثق في أعلى الشاشة مع صوت خفيف، وشارة بعدد الرسائل الجديدة على زر الدعم الفني. الضغط على التنبيه يفتح المحادثة مباشرة.
2. **على الهاتف** (التطبيق مغلق أو في الخلفية): يصل إشعار على شاشة الهاتف بعنوان «رد من الدعم الفني» ونص الرسالة، والضغط عليه يفتح تطبيق العميل على المحادثة.

## تجربة العميل
- عند أول دخول للمحادثة يظهر زر «تفعيل الإشعارات»؛ يضغطه العميل فيطلب الهاتف الإذن.
- إن رفض أو كان المتصفح لا يدعم الإشعارات، تبقى التنبيهات داخل التطبيق تعمل.
- على الآيفون: الإشعارات تعمل فقط بعد تثبيت تطبيق العميل على الشاشة الرئيسية (قيد من آبل)، وسنعرض هذه الملاحظة للعميل.
- لا يصل تنبيه إذا كان العميل يشاهد المحادثة نفسها في تلك اللحظة.

## ما يلزم منك
ربط خدمة إشعارات Firebase (مجانية) بحساب Google: ستظهر بطاقة ربط أثناء التنفيذ مع خيار «Include web push».

## Technical details
- Connect `firebase_messaging` connector (with web push) → VITE public vars + server `FIREBASE_MESSAGING_API_KEY`.
- New table `customer_push_tokens (id, phone, token unique, created_at)`, RLS on, no client policies (server-only via supabaseAdmin).
- `customer-support.functions.ts`: `supportRegisterPush({token})` stores token for the session phone; `supportUnread({since})` returns count of agent messages after last-seen timestamp.
- `crm.functions.ts › sendMessage`: when `replyChannel(c) === "app"`, after inserting the message, send FCM to all tokens for `c.phone` via gateway `v1/projects/_/messages:send` (data.path=`/customer?support=1`); delete tokens returning UNREGISTERED/INVALID_ARGUMENT; failures logged, never block the reply.
- `public/firebase-messaging-sw.js` (messaging worker only, scope separate from app shell), registration skipped in iframe/preview.
- In-app: lightweight poll (every ~10s, only outside the chat) in `CustomerExperience` comparing latest agent message with a "last seen" marker kept in memory/session; toast + sound + badge; foreground `onMessage` also triggers the toast. Opening chat clears the badge.
- Back-layer rules unchanged; toast is not a dismissible layer.
- Test: unit test for "should notify" rule (agent message, customer not in chat → notify; in chat → no).

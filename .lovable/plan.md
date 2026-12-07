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

---

# تسجيل الاسم والرقم في الدعم الفني (إضافة)

## السلوك المطلوب
- أول مرة يفتح العميل الدعم الفني: يجب كتابة **الاسم** و**رقم الجوال** معاً (الاثنان إلزاميان).
- الرقم: **9 أرقام بالضبط**، ويبدأ بـ 77 أو 78 أو 71 أو 70 أو 73. غير ذلك تظهر رسالة: «رقم غير صحيح: 9 أرقام تبدأ بـ 77 أو 78 أو 71 أو 70 أو 73».
- بعد التسجيل يُحفظ الاسم والرقم، ولا تظهر خانات التعديل للعميل؛ يظهر فقط اسمه ورقمه مع زر «طلب تعديل البيانات».
- «طلب تعديل البيانات»: يكتب العميل الاسم/الرقم الجديد، فيصل طلب إلى فريق الدعم في CRM داخل محادثة العميل مع زرّي «قبول» و«رفض».
  - قبول: تتحدث البيانات ويصل العميل تنبيه «تمت الموافقة على تعديل بياناتك».
  - رفض: تبقى البيانات القديمة ويصله «تم رفض طلب التعديل».
- لا يستطيع العميل إرسال طلب جديد وهناك طلب معلّق.

## Technical details
- Validation rule `isValidSupportPhone(d) = /^(77|78|71|70|73)\d{7}$/` in `src/lib/support-phone.ts` (accept optional 967/00967 prefix stripped before check); used client + server in `supportStart`. Unit tests per prefix, wrong length, wrong prefix.
- `supportStart` requires `name` (1–120); stores `customers.name` once; the session is bound to that phone (existing `supportSince` kept). Once registered, `supportSend` ignores any `name` input.
- New table `support_profile_requests (id, customer_id, new_name, new_phone, status pending|approved|rejected, created_at, decided_at)`, grants to service_role only, RLS on, no client policies; partial unique index on (customer_id) where status='pending'.
- Server fns: `supportRequestEdit` (customer session), `listProfileRequests` / `decideProfileRequest` (dashboard password, CRM). Approval updates `customers.name/phone` (phone change rebinds the session on next `supportState`) and inserts a system agent message, which also triggers the push/in-app notification from part one.
- CRM chat header shows a pending-request card with accept/reject.

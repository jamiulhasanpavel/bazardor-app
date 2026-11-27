# বাজার দর (BazarDor)

বাংলাদেশের নিত্যপ্রয়োজনীয় পণ্যের দৈনিক দাম, বাজারভিত্তিক দর এবং দামের ওঠানামা এক জায়গায় দেখার একটি responsive web app।

## প্রযুক্তি

- Next.js 16 App Router এবং React 19
- TypeScript
- Tailwind CSS 4 ও custom CSS
- Better Auth (email/password, Google, GitHub)
- MongoDB

## প্রধান ফিচার

1. আজ দাম বেড়েছে ও কমেছে—এমন পণ্যের আলাদা তালিকা।
2. বিভাগ অনুযায়ী পণ্য দেখা এবং দামের ক্রমে সাজানো।
3. পণ্যের বিস্তারিত, সর্বনিম্ন/সর্বোচ্চ/গড় দাম এবং বাজারভিত্তিক দর।
4. Better Auth দিয়ে সাইন আপ, সাইন ইন, সোশ্যাল লগইন এবং প্রোফাইল আপডেট।
5. মোবাইল, ট্যাবলেট ও ডেস্কটপের জন্য responsive layout এবং loading skeleton।
6. আজকের পণ্যের দাম ও পরিবর্তন দেখানো চলমান price ticker।

## লোকালি চালানো

Node.js ও npm ইনস্টল করে repository-র root-এ:

```bash
npm ci
npm run dev
```

`.env.local`-এ `DATABASE_URL`, `BETTER_AUTH_SECRET` এবং `BETTER_AUTH_URL` সেট করুন। Google ও GitHub sign-in চালু করতে যথাক্রমে `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID` এবং `GITHUB_CLIENT_SECRET` যোগ করুন। OAuth provider credentials না থাকলে সংশ্লিষ্ট সোশ্যাল sign-in অপশন নিষ্ক্রিয় থাকবে।

Vercel deployment-এর জন্য Project Settings → Environment Variables-এ একই variable-গুলো Production environment-এ যোগ করুন। OAuth provider-এ callback URL হিসেবে `https://bazardor-app-eight.vercel.app/api/auth/callback/google` এবং `https://bazardor-app-eight.vercel.app/api/auth/callback/github` অনুমোদন করুন। Secret value repository বা chat-এ commit/share করবেন না।

Production build যাচাই করতে:

```bash
npm run lint
npm run build
```

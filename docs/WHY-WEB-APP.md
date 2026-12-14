# Why DiVascura is a web app (for now)

Short answer: the people DiVascura serves are almost all on Android phones with mobile data, and a caregiver or doctor should be able to open a shared record from a link without installing anything. A web app reaches all three roles today, from one codebase. Making it installable as a PWA (manifest, offline logging, push reminders) is the next step: the current MVP does not ship a manifest or service worker yet. Its real limits, mainly Bluetooth device sync on iPhone, are named below, together with the plan for them.

Each claim is tagged:
- **VERIFIED:** taken from the cited source.
- **VENDOR CLAIM:** comes from a company with an interest in the result.
- **OUR DESIGN:** a decision we made, not a measured fact.

---

## 1. The audience is on mobile data, and mostly on Android
- **VERIFIED · subscriptions:** Pakistan had about **210.6 million** telecom subscriptions in FY2025-26, of which **164.2 million** were broadband, for a broadband penetration of **65.1%** (PTA annual report, reported by Dawn and TechJuice). Subscriptions count connections, not people.
- **VERIFIED · Android share:** Android accounted for about **91%** of mobile web traffic in Pakistan in August 2026, and iOS for about **9%** (StatCounter, mobile-only series). This measures browsing activity, not devices sold.
- **What it means (OUR DESIGN, planned):** build for Android Chrome first, so the app installs from the browser, works offline and can send push reminders. iPhone users still get the full app in Safari.

## 2. A link beats an app store for a care team
- **OUR DESIGN · roles:** DiVascura has three roles: patient, caregiver and doctor. A daughter checking her mother's alerts, or a doctor opening a pre-visit summary, should not need to find, download and sign in to a new app first. With a web app, one link works on any phone, tablet or clinic computer.
- **VENDOR CLAIM · install friction:** Google has reported that PWA install banners converted **5–6×** more often than native app install banners at similar prompting, and that more than half of users who chose a native install from a banner did not finish it. The figure comes from Google's own data, so it is directional only.
- **OUR DESIGN · sharing:** links are also how people in Pakistan already share things: WhatsApp is the main messaging app (third-party estimates put it at about 100 million accounts; we do not cite an exact number). A shared DiVascura link opens straight into the app.

## 3. One codebase, instant updates and safety fixes
- **OUR DESIGN · release speed:** one Next.js codebase serves all three portals on every device. A fix to a safety rule, such as the urgent BP threshold, reaches every user on the next page load, with no app-store review and no waiting for people to update.
- **OUR DESIGN · simplicity:** for a small team in validation this is the fastest and cheapest route, and the code is open source with 36 automated tests.

## 4. What the web can do today
- **VERIFIED · Android:** Chrome on Android can install a PWA ("Install app"), run it full screen and send web push notifications.
- **VERIFIED · iPhone:** since iOS/iPadOS 16.4, web push works for web apps **added to the Home Screen**. Permission has to be asked after a tap, and there is no automatic install prompt: users add the app from the Share sheet (WebKit).

## 5. Honest limits, and the plan for them
- **VERIFIED · Bluetooth:** Web Bluetooth is supported in Chrome on Android (since Chrome 56) but **not** in Safari or any browser on iPhone (MDN/caniuse; WebKit has no plans to add it).
  - **Consequence:** direct Bluetooth sync from devices such as the EvoCheck BPM68 or a CGM cannot run in an iPhone browser.
  - **Plan (PROPOSED):**
    1. Manual entry. This is built today.
    2. File or CSV import from the device's own app.
    3. Web Bluetooth on Android, where the device protocol is open and the maker approves it.
    4. A small native companion app (for example a wrapped PWA or Capacitor) only if device sync proves valuable in the pilot. Every step depends on manufacturer-approved access.
- **VERIFIED · iPhone install:** there is no automatic prompt on iPhone, so we add a short "Add to Home Screen" guide.
- **OUR DESIGN · production backend:** today the demo keeps simulated data in the browser. A production version needs a secure server database with authentication, encryption and audit logs before any real patient uses it.

## 6. Decision
Stay web-first through validation and the pilot. Revisit a native companion only when one of these happens:
- Device sync needs Bluetooth on iPhone.
- Reminders prove unreliable as web push.
- Pilot users ask for it.

Measure install rate, reminder delivery and retention in the pilot. Do not assume them.

---

## Sources
- PTA figures (FY2025-26), as reported:
  - [Dawn: digital economy grows in FY2025-26](https://www.dawn.com/news/2007240/digital-economy-grows-in-fy2025-26-as-it-sector-posts-gains)
  - [TechJuice: telecom revenue FY2025-26](https://techjuice.pk/pakistans-telecom-sector-revenue-rises-11-to-rs1-289-trillion-in-fy2025-26)
  - [PTA](https://pta.gov.pk/)
- [StatCounter: mobile OS market share, Pakistan](https://gs.statcounter.com/os-market-share/mobile/pakistan)
- [WebKit: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- [OneSignal: web push for iOS](https://documentation.onesignal.com/docs/en/web-push-for-ios)
- Web Bluetooth support:
  - [MDN: Web Bluetooth API](https://developer.mozilla.org/Web/API/Web_Bluetooth_API)
  - [caniuse: Web Bluetooth](https://caniuse.com/web-bluetooth)
  - [Chrome Developers: Bluetooth](https://developer.chrome.com/docs/capabilities/bluetooth)
- [Google developer post (Owen Campbell-Moore): native vs web install trade-off](https://medium.com/@owencm/the-surprising-tradeoff-at-the-center-of-question-whether-to-build-an-native-or-web-app-d2ad00c40fb2)
- [DataReportal: Digital 2026 Pakistan](https://datareportal.com/reports/digital-2026-pakistan)

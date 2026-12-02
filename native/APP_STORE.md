# Brightboard on the App Store: steps and listing

The iPhone/iPad app is in `native/ios`. It's the same Brightboard app, bundled so it works fully offline.
It's sold as a **paid app ($9.99)**, so Apple handles payment, tax and refunds. The store version has no lock screen, no buy buttons, and no links that leave the app.

## Your steps (in order)

1. **Enroll in the Apple Developer Program** ($99/year). Use the Apple Developer app on your iPhone → Enroll → **Individual**. Approval takes 1–2 days.
2. **Register the app ID.** Go to developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** → App IDs → App. Description: Brightboard. Bundle ID (explicit): `com.getbrightboard.app`.
3. **Create the app in App Store Connect.** Go to appstoreconnect.apple.com → Apps → **+** → New App.
   - Platform: iOS · Name: **Brightboard: Talk & Routines** · Language: English (U.S.)
   - Bundle ID: com.getbrightboard.app · SKU: `brightboard-ios` · User access: Full
   - Then App Information shows the app's **Apple ID** (a number). Send it to Claude for `codemagic.yaml`.
4. **Sign the Paid Apps agreement.** Business → Agreements: accept **Paid Apps**, then add your **tax form (W-9)** and **bank account**. Paid apps can't go on sale until this is done.
5. **Make an API key for the cloud build.** Users and Access → Integrations → App Store Connect API → **+**. Name: Codemagic · Access: **App Manager**. Download the `.p8` file (you can only download it once) and note the **Issuer ID** and **Key ID**.
6. **Set up Codemagic** (free, 500 Mac build minutes a month):
   - Sign up at codemagic.io with **GitHub**, choose a **personal** account, and add the repo `michaelarauza/brightboard`.
   - Teams → Integrations → App Store Connect → add the key from step 5 and name it exactly **Brightboard ASC**.
   - Start the **Brightboard iOS (App Store)** workflow. It builds, signs and uploads to **TestFlight**.
7. **Test on your iPhone** with the TestFlight app.
8. **Fill in the listing** below, upload the screenshots from `native/store/`, and click **Submit for Review**.

## Listing text

**Name (30):** Brightboard: Talk & Routines
**Subtitle (30):** Picture talk, schedule, timer
**Primary category:** Education · **Secondary:** Productivity
**Price:** $9.99 (one-time)
**Age rating:** answer "None" to every content question → **4+**
**Kids Category:** don't opt in for version 1. Parents are the buyers, and the app is still rated 4+. Opting in adds extra review rules; we can add it later.

**Promotional text (170):**
Help your child say it, see the day, and know when time is up. A picture talk board, visual schedule and visual timer in one calm, private app.

**Description:**
Brightboard puts three everyday visual supports in one simple app, for kids who do better when they can see it.

TALK
• Tap pictures to build a sentence, then tap "Say it" to hear it out loud
• Quick words always on screen: I, want, more, help, stop, all done
• Feelings, needs, food, drinks, play, places, people and actions
• Colour-coded by word type, the way speech therapists teach
• Add your own words with a picture: favourite snacks, names, places

MY DAY
• One step at a time, with a big "Now" card and a "Next" card
• Ready-made morning, after-school, bedtime and weekend routines
• Make your own for the doctor, a haircut or a new school
• Reads each step aloud and celebrates when the routine is done

TIMER
• A coloured wedge shrinks as time runs out, so kids can see time passing
• One-tap presets from 1 to 15 minutes, plus a gentle chime when time is up

MADE FOR FAMILIES
• Parent settings open with a press-and-hold, so kids can't change things by accident
• Works offline
• Backup and restore to move your words and routines to a new device
• No accounts, no ads, no tracking. Everything stays on your device.

Brightboard is an everyday support tool. It isn't a medical device or a substitute for speech therapy.

**Keywords (100):** AAC,autism,visual schedule,speech,timer,routine,picture board,communication,special needs,nonverbal
**Support URL:** https://getbrightboard.com
**Marketing URL:** https://getbrightboard.com
**Privacy Policy URL:** https://getbrightboard.com/privacy.html
**Copyright:** 2026 Michael Arauza

## App Privacy (nutrition label)
- Data collection: **"No, we do not collect data from this app."**

## App Review notes
Brightboard works offline with no login or account. To open the parent settings, press and hold the ⚙︎ (or "Parent ⚙︎") button for about 1.5 seconds. That's the parental gate. From there, "Edit tiles & routines" lets parents add words and routines. Speech uses the built-in iOS text-to-speech voice. The app has no in-app purchases, ads, analytics or network requests.

## Screenshots
- iPhone 6.9" (1290 × 2796): `store/iphone/1-talk.png` … `4-custom-routine.png`
- iPad 13" (2064 × 2752): `store/ipad/1-talk.png` … `4-custom-routine.png`
- Optional app preview video: `../img/demo.mp4` (needs to be re-exported at an App Store preview size if you want to use it)

## Updating the app later
Change files in `app/`, then run the Codemagic workflow again. It copies the web app in and bumps the build number automatically. Raise `MARKETING_VERSION` in Xcode settings (or ask Claude) for a new version number like 1.1.

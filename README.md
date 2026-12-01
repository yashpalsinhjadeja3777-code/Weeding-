# મંગલ પરિણય · Wedding Invitation Website (v2)
ચિ. યશપાલસિંહ સંગ ચિ. હિરલબા · બુધવાર, તા. ૧૦-૨-૨૦૨૭

## What's in this folder
```
index.html            the invitation website (text copied exactly from the kankotri)
guest.html            YOUR PRIVATE PAGE: make personal links + personal PDF kankotri for guests
css/style.css         design, colours, animations
css/guest.css         styles for guest.html
js/main.js            envelope, music, petals, parallax, today's function, countdown, sharing
js/guest.js           personal links, WhatsApp messages, PDF maker
js/premium-card.js    draws the 5 premium PDF pages
js/qrcode.js          QR code maker (MIT licence, Kazuhiko Arase)
assets/img/           artwork cut from your own card + mandala ornament
assets/card/          original card pages as images (gallery)
assets/music/         music.mp3 (soft background music)
assets/invitation.pdf your original PDF
assets/og-image.jpg   picture WhatsApp shows when the link is shared
```

## Publish free (pick one)

### Option A: Netlify Drop (easiest, about 2 minutes)
1. Unzip this folder on a computer.
2. Open https://app.netlify.com/drop and sign up free (Google login works).
3. Drag the whole `wedding-site` folder onto the page.
4. You get a link like `https://random-name.netlify.app`.
5. Site settings → Change site name → e.g. `yashpalsinh-hiralba` → your link becomes
   `https://yashpalsinh-hiralba.netlify.app`.
To update later: Deploys → drag the folder again.

### Option B: GitHub Pages
1. Create a free account at https://github.com and a new **public** repository, e.g. `wedding`.
2. "Add file → Upload files" → drag in everything *inside* the folder → Commit.
3. Settings → Pages → Source "Deploy from a branch", Branch `main` / root → Save.
4. After about a minute: `https://YOUR-USERNAME.github.io/wedding/`.

## Your private guest page
Open `https://YOUR-SITE/guest.html` (keep this link to yourself, it is not linked anywhere on the site).
- **One guest:** type the name (Gujarati). You see the PDF cover with the name.
  - *PDF મોકલો*: makes a 5-page premium kankotri PDF (phone size, 360 × 630 pt):
    1. cover (maroon): guest name on the "શ્રીમાન" line
    2. માંગલિક અવસરો (green): all 5 functions
    3. પત્રિકા (gold): the invitation letter, guest name on "સુજ્ઞ મહાશય શ્રી"
    4. પરિવાર (rani pink): all family lists
    5. ટહુકો, શુભ સ્થળ, QR code to the website (kumkum)
    On a phone it opens the share menu: choose WhatsApp. On a computer it downloads.
  - *WhatsApp પર લિંક*: opens WhatsApp with a ready message and the guest's personal link.
- **Many guests:** paste names (one per line) and press *યાદી બનાવો*.
Guest names use the Kumar One font; the couple's names use Shrikhand. The page design lives in
`js/premium-card.js` (colours at the top, one function per page).

## Music
`assets/music/music.mp3` (gentle santoor + tanpura, original, no copyright issue) starts softly when the
envelope opens and repeats. To use another song, put your MP3 in `assets/music/` with the name
`music.mp3`, and set `loopLength` in `js/main.js` CONFIG to the song's length in seconds (or 0 to use the
full song). Guests can mute with the button at top right.

## Today's function
Before the wedding the events section shows "આગામી પ્રસંગ" (next function). On 9 and 10 Feb 2027 it
shows "હાલ ચાલુ છે" (on now) and "હવે પછી" (next) automatically.
To preview it now, add `?now=2027-02-10T13:00:00%2B05:30` to the link.

## After publishing (for a nice WhatsApp preview)
In `index.html`, change `<meta property="og:image" content="assets/og-image.jpg">` to your full link,
e.g. `https://yashpalsinh-hiralba.netlify.app/assets/og-image.jpg`, then re-upload.

## Change settings
Top of `js/main.js` → `CONFIG`: countdown time, Google Maps search text, music volume.
Top of `js/guest.js` → `CARD`: where the name and QR code are printed on page 1.
If you send an exact Google Maps link for the Samaj Wadi, the map buttons can point to that exact pin.

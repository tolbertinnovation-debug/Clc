# Chat server for "Ask Christ Laborers"

The website is on GitHub Pages, which cannot keep a secret. This small Vercel
function holds the Grandpa AI key, adds the church's instructions, and asks
Grandpa AI for the website's chat box. The key is never in the web page.

## Set it up (free, about 10 minutes)

1. Sign in at **vercel.com** with GitHub.
2. **Add New → Project**, pick this repository, and set **Root Directory** to `chat-server`. Deploy.
3. In the project: **Settings → Environment Variables**, add
   - `GRANDPA_API_KEY` = your `gpa_…` key (Production)
   - optional `ALLOWED_ORIGINS` = the sites allowed to use it, comma-separated.
     Default: `https://clwac-church.org,https://www.clwac-church.org`
4. **Deployments → Redeploy** (a new setting only works after a new deployment).
5. Copy the address, e.g. `https://clc-chat.vercel.app`, and in
   `assets/js/chat.js` set:
   ```js
   endpoint: "https://clc-chat.vercel.app/api/ask",
   ```
   Then run `./stamp-assets.sh`, commit and push.

## Check it

Open the website, open the chat, ask "What is the Gospel?". View the page
source (Ctrl+U) and search for `gpa_`: it must not be there.

If the server is down or out of credit, the chat still answers from its
built-in church facts and Gospel guide.

## Keep your credit safe

Use a key just for this website, with only the credit you are happy for it to
use. Each question is limited to 2,000 characters, the last 12 messages, and
600-token answers. If a key ever leaks, replace it at libgrandpaai.com.

# Chat server for "Ask Christ Laborers"

The website is on GitHub Pages, which cannot keep a secret. These small Vercel
functions hold the Grandpa AI key, so the key is never in the web page:

| Address | What it does |
| --- | --- |
| `/api/ask` | Adds the church's instructions and gets Grandpa AI's answer |
| `/api/speak` | Reads an answer aloud in Grandpa AI's voice (MP3) |
| `/api/listen` | Turns a visitor's spoken question into text |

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

## Fewer builds

`vercel.json` tells Vercel to skip building when a push changes only the
website and nothing in `chat-server/`, so website updates don't use up
Vercel's daily build limit.

## Voice settings (optional)

Add these in Vercel → Settings → Environment Variables, then redeploy:

- `GRANDPA_VOICE`: `onyx` (default, deep male), or `cedar`, `ash`, `ballad`, `verse` (male), `marin`, `coral`, `sage`, `shimmer` (female)
- `GRANDPA_ACCENT`: `light` (default), `full` (strong Liberian accent) or `off`
- `GRANDPA_SPEED`: `0.95` by default (Grandpa reads between 0.75 and 1.5)

Reading aloud costs about $0.03 per 1,000 characters (a few cents an answer);
listening about $0.006 a minute. If Grandpa's voice is unavailable, the chat
uses the visitor's own phone voice instead.

## Check it

Open the website, open the chat, ask "What is the Gospel?". View the page
source (Ctrl+U) and search for `gpa_`: it must not be there.

If the server is down or out of credit, the chat still answers from its
built-in church facts and Gospel guide.

## Keep your credit safe

Use a key just for this website, with only the credit you are happy for it to
use. Each question is limited to 2,000 characters, the last 12 messages, and
600-token answers; read-aloud to 2,000 characters; recordings to 45 seconds. If a key ever leaks, replace it at libgrandpaai.com.

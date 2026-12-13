# SELFCRAFT AI V2

Mobile-first AI web-tool builder. Users describe a tool, receive a plan and HTML/CSS/JS, preview it in a sandboxed iframe, and download the generated files.

## Deploy on Cloudflare Pages

- Framework preset: None
- Build command: leave empty
- Build output directory: `/` (repository root)
- Root directory: leave empty
- Ensure `index.html` and the `functions/` directory are at repository root.
- In Pages → Settings → Variables and Secrets, add a secret named `GEMINI_API_KEY` containing your Google AI Studio key. Never put this key in `index.html` or GitHub.
- Redeploy after adding the secret.

Cloudflare Pages automatically deploys the Functions routes:
- `GET /api/health`
- `POST /api/generate`

## Test

Open the deployed site. The top status should say `AI backend connected`. Describe a simple tool and select Generate. The generated result should show a plan, preview, and downloadable HTML/CSS/JS files.

## Security notes

The API key is read only from the Cloudflare Pages Function environment. Generated code is previewed in a sandboxed iframe and the prompt tells the model not to use remote scripts or network access. Generated code is still untrusted: review and test before publishing or using it with real data. Add rate limiting and abuse controls before opening the service publicly.

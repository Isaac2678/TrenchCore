# TrenchCore LLC

The static site at https://trenchcorellc.com/ is published from the root of main by GitHub Pages. There is no build step. Serve the root with a local web server for testing so root-relative links work.

## Maintaining the site

- Keep navigation, footer, phone number and organization metadata consistent across all HTML pages.
- Update both estimate forms in index.html and contact.html together. Service-specific links use contact.html?service=utility#estimate with the matching option value.
- FormSubmit forwards inquiries to Kevin@trenchcorellc.com. Changing the recipient requires activating the new address. Never commit inbox credentials. Mock the POST in automated tests. HTTP 200 alone does not confirm acceptance.
- script.js includes a broad referral source and landing page in requests. A Google Business Profile website URL can use https://trenchcorellc.com/?utm_source=google&utm_medium=organic&utm_campaign=business_profile
- The in-memory dataLayer emits phone_click, quote_start, quote_error, quote_email_click and quote_accepted. No analytics collector is installed. Review privacy disclosures before connecting one.
- Keep sitemap.xml, canonical links and structured data current when adding service pages. Link to the new page from the services overview and related services.
- Serve responsive WebP photos and the click-to-play video from media. Keep source photos in TC Photos.
- Test the call links, quote form success and rejection, mobile menu and service selection on both phone and desktop layouts before publishing.

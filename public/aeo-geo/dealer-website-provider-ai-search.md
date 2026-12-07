# Dealer website platforms and AI search: what to ask your provider and what you can change

> What to ask your dealer website provider about AI search: robots.txt, bot blocking, JavaScript, vehicle page text, schema and who fixes what.

Source: https://autolander.ai/aeo-geo/dealer-website-provider-ai-search/  
Author: Michael Garber, Co-founder, AutoLander  
Published: December 7, 2026  
Updated: December 7, 2026

**Short answer:** Your dealer website provider often controls the three things AI search depends on: robots.txt, the security service or CDN, and the page templates. So the practical route is a precise request that asks which AI crawlers are allowed, whether search bots get challenged, whether price, mileage and VIN are in the HTML, and whether vehicle markup matches the page. Put one change per line, say how to test it, and re-check after about 24 hours.

## Who controls AI search access: you or your dealer website provider?

On many dealer websites, the website provider controls AI access, because it hosts the robots.txt file, runs or contracts the CDN and firewall, and owns the page templates. [OpenAI’s requirement](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) for ChatGPT search touches both robots.txt and the host or CDN, so the dealer’s job is a clear, testable request to that provider.

That split is normal and sensible. Platforms that host many dealer sites tend to keep templates and security rules centralized, which protects every store from one bad edit. It also means the decisions that shape your AI visibility were often made once, at the platform level, possibly before AI search crawlers existed, and nobody at the store has read them since.

You do not need to become a web developer to fix it. You need the right questions, a way to test the answers and someone who follows up. Follow-up is the part that slips when the store gets busy, and it is built into [AEO for car dealerships](https://autolander.ai/aeo-geo-for-car-dealers/) as we run it: a written fix list sent to your provider with your authorization, chased every week and re-checked until each fix is live.

## What should you ask about robots.txt?

Ask your provider which AI user agents your robots.txt allows or blocks today, whether you can allow the AI search crawlers by name, and whether training bots can be set separately. Ask for the answer in writing, with the current file attached, so you can check it yourself.

- Which AI crawlers does our robots.txt name today, and what does each one allow or disallow? Include the catch-all User-agent: * group in the answer.
- Can you allow OAI-SearchBot, Claude-SearchBot, Claude-User and PerplexityBot by name? [OpenAI](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) and [Perplexity](https://docs.perplexity.ai/guides/bots) document these as the crawlers their search and answers rely on.
- Can training crawlers such as GPTBot and ClaudeBot be set separately, so the store decides on training without touching search? Our breakdown of [robots.txt rules for AI crawlers](https://autolander.ai/aeo-geo/should-dealers-block-ai-crawlers/) explains the difference.
- Can we edit robots.txt ourselves, or does every change go through a support ticket? If it is a ticket, how long does one usually take?
- Is robots.txt shared across every site on the platform, or is ours our own? A shared file means a change request may need a platform decision.

## What should you ask about bot protection and firewalls?

Ask which security service sits in front of your site, whether it challenges AI search crawlers, whether OpenAI’s published IP ranges are allowed, and whether you can see a log of which AI bots reach the site. This layer can block crawlers even when robots.txt allows them.

- Which CDN, firewall or bot protection service fronts our site, and who holds the account?
- Are AI search crawlers challenged, rate limited or blocked? A challenge page a person clicks through can stop a crawler completely.
- Are OpenAI’s published search bot IP addresses allowed at the host or CDN? [OpenAI asks](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) for this on top of robots.txt.
- Is there a crawler log we can see? Some services have one: [Cloudflare’s AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/), for example, shows which AI services access a site and lets the owner allow or block each crawler. Our guide to [Cloudflare’s AI bot settings](https://autolander.ai/aeo-geo/cloudflare-ai-bots-dealer-websites/) walks through that screen.
- Will you tell us before any security setting changes, so we can re-check AI access the same week?

## What should you ask about JavaScript and vehicle page text?

Ask whether price, mileage and VIN are in the HTML when a vehicle page first loads or injected later by scripts, and what a text-only fetch of a vehicle page returns. Crawlers that skip JavaScript only see what the server sends, so the answer decides what they can read.

- Are price, mileage and the full VIN in the server-rendered HTML of every vehicle detail page? [A 2024 analysis by Vercel and MERJ](https://vercel.com/blog/the-rise-of-the-ai-crawler) found that the AI crawlers from OpenAI, Anthropic and Perplexity did not render JavaScript at the time.
- What does a plain text fetch of a vehicle page show? Ask for one example, or check it yourself with view source. [Bing says](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) important information should be visible on the URL itself and warns against hiding critical content behind client-side rendering. Our checklist for [readable vehicle detail pages](https://autolander.ai/aeo-geo/vehicle-detail-page-ai-readable/) covers the rest of the page.
- Do payment calculators, price badges or incentive banners stand in for the actual price in the text? A price that only exists inside a script or an image is invisible to a crawler that reads text.
- Is the price on the vehicle page the same price in the inventory feed and in any structured data? Mismatches confuse buyers and machines alike.

## What should you ask about structured data?

Ask whether the site carries AutoDealer or LocalBusiness markup with your departments, and whether vehicle pages carry Vehicle and Offer markup that matches the visible price. Structured data helps machines read a page, and Google says it is optional for AI search, so treat it as a clarity aid.

- Is there AutoDealer or LocalBusiness markup on the site, with name, address, phone, hours and a department for sales, service and parts? [Google’s LocalBusiness documentation](https://developers.google.com/search/docs/appearance/structured-data/local-business) requires name and address, recommends department for businesses with distinct departments, and says to use the most specific subtype possible.
- Do vehicle detail pages carry Vehicle markup with the VIN, mileage and other specs, and Offer markup with the price? [Schema.org’s Vehicle type](https://schema.org/Vehicle) includes vehicleIdentificationNumber and mileageFromOdometer, among other properties.
- Does the markup match what a buyer sees? [Bing says](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) markup must accurately reflect visible content, and that structured data may support clearer grounding without securing visibility on its own.
- Who updates the markup when prices change? If the feed updates the page and leaves the markup behind, the two drift apart.
- [Google says](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) structured data is not required for its generative AI search, so a missing field is a clarity issue rather than an emergency. Our guide to [car dealership schema markup](https://autolander.ai/aeo-geo/car-dealership-schema-markup/) covers what to include.

## What if you are on an OEM certified website program?

If your store is on an OEM certified website program, the rules about what you can change come from that program and vary by manufacturer. Ask your provider in writing which of these requests the program allows: robots.txt edits, security settings, vehicle page templates and added structured data. Some changes may need program approval.

Programs exist for real reasons, from brand consistency to co-op eligibility, so work inside them. Most of the requests in this article are settings and template details, which leaves a provider room to say yes. Where the answer is no, get the reason in writing, because it tells you where AI access is being decided.

One honest note about us: AutoLander is not on any manufacturer’s approved-vendor list, and our service does not include manufacturer program approval or co-op eligibility. We work alongside the provider and the program you already have.

## How do you write a fix request the provider will act on?

Write one issue per line, state the exact change, say how to test it, and set a date to re-check. A provider’s support team can act on a request like that without a meeting, and you can confirm each fix yourself instead of waiting for a status update.

1. **Name the problem in one line** — For example: “OAI-SearchBot and Claude-SearchBot are blocked by the User-agent: * group in robots.txt.” One issue per line keeps tickets from bouncing between teams.
2. **State the exact change** — Write the change you want rather than the outcome you hope for: “Add named groups allowing OAI-SearchBot, Claude-SearchBot, Claude-User and PerplexityBot.” A request like “make us show up in ChatGPT” gives a support agent nothing to do.
3. **Say how you will test it** — Add the check you will run: open /robots.txt, view source on three vehicle pages, or read the crawler log. A request with a test attached is easier to close correctly.
4. **Set a re-check date** — Give a date to look again, a few business days out. Keep the thread, and reply on it when the re-check passes or fails.
5. **Keep a written trail** — Save each request and reply, so a redesign or a staff change on either side does not quietly undo the work. If you would rather not run this yourself, our team sends the fix list with your written authorization, chases it every week and re-checks your site until each fix is live.

## How do you check the fix went live?

Check the fix yourself: re-open robots.txt, re-fetch a vehicle page, and look at the security settings or crawler log again. Wait about a day before judging crawler behavior, since OpenAI says its systems take about 24 hours to reflect a robots.txt change. Then write down the date and the result.

- Open yoursite.com/robots.txt in a private browser window and confirm each named group reads as requested. [OpenAI says](https://developers.openai.com/api/docs/bots) robots.txt changes take about 24 hours to be reflected for OAI-SearchBot.
- View source on three vehicle pages of different ages and search for price, mileage and VIN.
- Ask for a dated screenshot of the bot or firewall settings that changed.
- Run the same check again after the next site update or redesign, because template changes can undo old fixes.
- Log each result with the date, so the next person at the store knows what was fixed and what is still open.

## Sources

Every claim here about OpenAI, Anthropic, Perplexity, Google, Microsoft Bing, Cloudflare and Vercel comes from that organization’s own published pages, listed below. Provider settings and crawler rules change over time, so bring the current version of each page to your provider conversation.

- [OpenAI Help Center: Searching the web with ChatGPT](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)
- [OpenAI: Overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [Anthropic: how Anthropic crawls the web](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
- [Perplexity: Perplexity crawlers](https://docs.perplexity.ai/guides/bots)
- [Microsoft Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- [Vercel: The rise of the AI crawler, December 2024](https://vercel.com/blog/the-rise-of-the-ai-crawler)
- [Cloudflare Docs: AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
- [Google Search Central: LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business)
- [Google Search Central: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Schema.org: Vehicle](https://schema.org/Vehicle)
- [Google Search Central: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)

## Frequently asked questions

### Do I need to switch website providers to show up in AI answers?

Usually not. Most of what AI search depends on, including crawler access, security settings, vehicle page text and markup, can be changed by the provider you already have. Start with a written fix list and see what comes back. Switching providers is a big project, and no one can promise it will change what an AI assistant says.

### Can my website provider block AI crawlers without telling me?

It can happen without anyone intending it. A platform-wide robots.txt update, a new security rule or a CDN default can change what AI crawlers reach, and nobody at the store gets a notice. That is why the check is worth repeating after any redesign or security change.

### Is my provider’s SEO package the same as AEO?

They overlap. AEO and GEO build on SEO: [Google says](https://developers.google.com/search/docs/appearance/ai-features) a page must be indexed and eligible for a snippet to show as a link in its AI features, which is ordinary SEO work. AEO adds answer-first pages, AI crawler access and consistent store facts across the sites assistants read. Keep your provider’s SEO and ask how it handles the AI pieces.

### How long should a website fix take?

It depends on the provider and the fix. A robots.txt edit is small, while a vehicle page template change can take longer and may need testing across every unit. Ask for a date in writing, re-check on that date, and follow up every week until it is live. Once robots.txt changes, OpenAI says its search crawler reflects it in about 24 hours.

**Get my free scan:** https://autolander.ai/aeo-geo-for-car-dealers/#scan-form

## Related

- [AEO and GEO for car dealers: free AI Visibility Scan and plans](https://autolander.ai/aeo-geo-for-car-dealers/)
- [AI for car dealerships: what actually works](https://autolander.ai/guide/ai-for-car-dealerships/)
- [Car dealership marketing: the 2026 playbook](https://autolander.ai/guide/car-dealership-marketing/)
- [About AutoLander — who we are and how our data is produced](https://autolander.ai/about/)
- [Can ChatGPT and Claude read your dealership website? A 15-minute check](https://autolander.ai/aeo-geo/can-chatgpt-see-my-dealer-website/)
- [Cloudflare AI bot blocking on dealer websites: what to allow](https://autolander.ai/aeo-geo/cloudflare-ai-bots-dealer-websites/)
- [Vehicle detail pages AI can read: price, mileage and VIN as text](https://autolander.ai/aeo-geo/vehicle-detail-page-ai-readable/)
- [Should your dealership block AI crawlers? Search bots vs training bots](https://autolander.ai/aeo-geo/should-dealers-block-ai-crawlers/)
- [llms.txt for car dealerships: what it does and what it doesn’t](https://autolander.ai/aeo-geo/llms-txt-for-car-dealerships/)
- [Vehicle inventory feeds and AI shopping: what dealers need](https://autolander.ai/aeo-geo/inventory-feeds-ai-shopping/)
- [AEO checklist for car dealerships: 25 checks for this week](https://autolander.ai/aeo-geo/aeo-checklist-for-dealerships/)

---
AutoLander: AEO and GEO for car dealers. https://autolander.ai/aeo-geo-for-car-dealers/

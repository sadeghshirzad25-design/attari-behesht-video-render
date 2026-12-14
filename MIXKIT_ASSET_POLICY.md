# Mixkit footage policy

## Approved commercial use

A clip is eligible for Attari Behesht business content only when its individual Mixkit detail page explicitly states that it is available under the **Mixkit Stock Video Free License** for commercial or personal use. The Free License allows social-media video posts, online marketing ads, and commercial projects; attribution is not required, though credit is welcome.

## Hard rejection

Reject any item marked **Restricted License**, including clips whose free download is described as personal use only. Restricted License items cannot be used in company social-media posts or advertising. A category page or a generic statement about Mixkit is not sufficient proof; verify the individual item page.

## No-repeat rule

Before rendering, compare every selected asset ID and source URL against `assets/used_assets.json`. Reject duplicates. After a reel is rendered and accepted into the production pipeline, append its assets to that history. The legacy Pexels clip IDs already listed there are permanently blocked.

## Curated candidates

`assets/mixkit_catalog.json` contains candidate items whose individual detail pages were checked on 2026-12-14. These are a curated starting catalog, not proof that the automated download adapter has been implemented. The next implementation step must validate actual MP4 retrieval and decode each file before enabling any render or Zernio handoff.

## Official license references

- Free License: https://mixkit.co/license/modal/videoFree/
- Restricted License: https://mixkit.co/license/modal/videoRestricted/
- License overview: https://mixkit.co/license/

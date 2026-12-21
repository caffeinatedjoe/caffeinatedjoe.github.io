---
layout: post
title: "Ripping my discs into Jellyfin with Grok Bot"
date: 2026-11-02
thumb: /assets/img/jellyfin-rips-thumb.svg
permalink: /blog/jellyfin-rips/
description: How I got my DVDs and Blu-rays into my Jellyfin library by texting Grok Bot from my phone.
nav: blog
---

I run a Jellyfin server at home and rip my own DVDs and Blu-rays into it. Some episodes in the library were damaged, and some were missing. Ripping a disc by hand means sitting at the laptop babysitting MakeMKV and the encoder. I wanted to hand that off, so I set up a Grok Bot just for the Jellyfin laptop and named it Jellyfin Manager.

All the work happened on Grok Bot's side. It reached the laptop at home, ran the ripping and encoding, and checked the results. I only talked to it from my phone. My part was physical: put a disc in the drive, swap it when the bot told me to, unplug the drive when it hung.

## How it went

Chief of Staff had already started on the laptop before Jellyfin Manager existed. My first message to the new bot was this:

> "I already instructed chief of staff on what to do so check in with him to see what's going on and just pick it up where he left off"

After that it was mostly short texts. "Next disc is in." "Disc is in." The bot read each disc, figured out which titles were the episodes as they aired, and skipped the extended cuts and extras. Then it ripped, encoded, checked each file for damage, and put it in the right folder with the right name. When a disc finished ripping it told me the drive was free. When a batch landed in the library it told me to rescan Jellyfin. It kept a checklist in my notes up to date so I could see which episodes were still missing.

I had more discs than it had drive time, so I asked:

> "I've got more discs to load, so make sure to let me know as soon as I can swap out for another disk"

After that it messaged me as soon as each rip finished, instead of waiting for the encodes.

## The discs that didn't cooperate

Not every disc worked. One Blu-ray kept failing at the same spot near the start, even after I cleaned it. The bot tried a slow rescue copy and stopped before the drive hung again. After a few tries I told it:

> "OK, give up on that one. Remove any files that you have for it and then let's try the next disc I just put in."

It deleted the files and moved on. A DVD after that wouldn't show up in the drive at all, and we skipped it too.

## The disc that wouldn't fit

The laptop's drive is small, and one long Blu-ray movie was too big to rip as a raw file first. I asked:

> "Any way to do it in chunks?"

The bot found a way to encode the movie straight off the disc, so the big raw file never had to land on disk. The disc had to stay in the drive for the whole encode, but it worked. The next two discs in that series went the same way. By the next day, the episodes that had been missing were filled in.

## What I think

This worked for a job I didn't want to sit and watch. I swapped discs and sent one-line texts; the bot did the rest and pinged me when it needed something. Damaged discs were the weak spot. Some discs just won't read, and retrying doesn't fix that. For everything else I'd do it this way again.
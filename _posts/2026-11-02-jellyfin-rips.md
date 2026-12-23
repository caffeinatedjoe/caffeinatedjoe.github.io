---
layout: post
title: "From owned discs to Jellyfin, with Grok Bot doing the tedious parts"
date: 2026-11-02
thumb: /assets/img/jellyfin-tv-home.jpg
permalink: /blog/jellyfin-rips/
description: I put Jellyfin on an old laptop, let Grok Bot run the rip-and-encode scripts, and ended up with ad-free movies on our Android TV projector.
nav: blog
---

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-rips-hero.svg' | relative_url }}" alt="Graphic linking a home disc, a crystalline play mark, and a projector screen" width="800" height="320" loading="eager" decoding="async">
<figcaption class="post-figure__caption">Discs we already own, served up without another streaming subscription.</figcaption>
</figure>

Really the only streaming platform we subscribe to, during colder and darker seasons of the year, is Disney+. When we are interested in a new release, if it's from Disney we'll just wait for it to land on the streaming platform, but movies from other studios we will end up renting or purchasing through Amazon. We also own a pile of DVDs and Blu-rays, though, and a lot of what we actually watch comes from that shelf. So I wanted to make those discs easy to pull up on the smart projector in the living room, or even streaming to our phones, without digging through cases every time someone wants to watch something.

## Why Jellyfin

That meant picking a media server to host the library, and after looking at the usual self-hosted options, Jellyfin checked the most boxes with the least fuss. The interface is simple, there are no ads baked into the experience, and it doesn't tie you into anyone else's platform. Just as important to me, there's no slow creep towards another subscription or being locked out of my content (looking at you, Plex). The projector runs Android TV and already has a solid Jellyfin client, so it was a natural fit for the living room.

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-tv-home.jpg' | relative_url }}" alt="Jellyfin home screen on a living-room projector with Next up and Continue watching rows" width="1400" height="788" loading="lazy" decoding="async">
<figcaption class="post-figure__caption">Jellyfin on the living-room projector: ripped discs under Next up and Continue watching, with no ads or upsells.</figcaption>
</figure>

## The hardware, and handing the laptop to Grok Bot

With the cost of compute and storage being so high right now, I wanted to see what we could do with hardware we already had around the house. In that case I opted to use an older laptop from 2013 with a cracked display (such is life with kids). It wasn't pretty, but it had more than enough power to run Jellyfin and work through a stack of discs.

I started setting up the ripping process by hand right around the time I began experimenting with Grok Bot. After a few evenings of babysitting MakeMKV and an encoder, it clicked that I could give the bot access to that laptop and let it take over most of the tedious work.

So I spun up a dedicated Grok Bot for the job. The tools were already installed on the machine, including portable MakeMKV, the FFmpeg and ffprobe that ship with Jellyfin, and a folder structure that matches how we browse the library, so the bot simply found them and started using them. From then on it could reach into the laptop, run jobs, check its own output, and ping me on my phone when a disc needed to be changed out, or when the cheap Blu-ray drive's USB cable needed to be physically unplugged and replugged.

## Format and subtitle testing

Before ripping dozens of discs, I wanted to make sure we wouldn't have to go back and do the whole collection a second time. So we spent real time testing encode settings and subtitle behavior first, and settled on the spec below before batching anything.

<div class="encode-spec-card" markdown="0">
<p class="encode-spec-card__title">Settled encode &amp; subtitle spec</p>
<dl class="encode-spec-card__grid">
<div><dt>Container</dt><dd>MKV</dd></div>
<div><dt>Video</dt><dd>H.264 via <code>libx264</code>, <code>veryfast</code> preset (Intel Quick Sync would not cooperate on this laptop)</dd></div>
<div><dt>Bitrate</dt><dd>5,000 kbps target, 9,000 kbps max</dd></div>
<div><dt>Resolution</dt><dd>1080p, standard 16:9 (Blu-ray and broadcast/as-aired cuts without odd letterboxing)</dd></div>
<div><dt>Audio</dt><dd>AAC stereo at 192 kbps</dd></div>
<div><dt>Subtitles</dt><dd>Soft tracks only: <code>-map 0:s? -c:s copy</code>, toggles in the player, off by default unless forced</dd></div>
<div><dt>Chapters</dt><dd>Preserved from the source</dd></div>
</dl>
</div>

Subtitles turned out to matter more than I expected. After the kids go to bed, we often watch with the volume low, so being able to toggle on English subtitles is really handy. At the same time, keeping them as soft tracks means they aren't burned into the picture during daytime rewatches with the kids.

## Automated ripping workflow

Once the settings were locked in, the next step was getting the bot to repeat the same process reliably, disc after disc. Instead of running one long interactive session, Grok Bot wrote a set of PowerShell scripts that run on their own in the background, with each script handling one part of the job. That keeps things simple, and when something does go wrong, it's easy to see which step it happened in.

The process starts with MakeMKV, which pulls the titles off the disc in the USB drive. Those titles usually come off the disc with generic names like "Title 7," so the bot uses TheDiscDB and TMDb to match them to the real show, season, and episode, or to the right movie. FFmpeg then encodes each title into the MKV spec above. Before anything goes into the library, a full-decode check plays through the file to catch read errors, and for scratched discs there's a slower recovery pass, similar to `ddrescue`, that the bot can try before we give up. Once an episode or movie passes the check, it gets moved into the Jellyfin library and the raw intermediate files are deleted, which matters because the laptop's SSD is small and fills up fast.

<figure class="post-figure" markdown="0">
<picture>
<source media="(min-width: 640px)" srcset="{{ '/assets/img/jellyfin-pipeline-desktop.svg' | relative_url }}" width="920" height="490">
<img src="{{ '/assets/img/jellyfin-pipeline.svg' | relative_url }}" alt="Six-step workflow from loading a disc and messaging Grok Bot through ripping, identifying, encoding, verifying, and publishing to Jellyfin while cleaning up temp files." width="680" height="942" style="width: 100%; height: auto;" loading="lazy" decoding="async">
</picture>
<figcaption class="post-figure__caption">The disc-to-Jellyfin pipeline Grok Bot runs on the laptop, from loading a disc to cleaning up the temp files.</figcaption>
</figure>

## Edge cases

Of course, not every disc cooperates. Most of the problems we've run into come down to the cheap USB Blu-ray drive, which just isn't able to read every disc reliably. Some Blu-rays fail at the same timestamp no matter how carefully you clean them, and a bad read can leave the drive in a state where Windows loses it until the cable is unplugged and plugged back in.

We tried a few things to get around this. When a disc fails, the bot runs the slower rescue pass to see if it can read past the bad spot, and it stops that pass before the USB connection hangs again. For one long movie, the raw rip was too big to stage on the laptop's drive, so the bot encoded straight from the disc instead. That meant the disc had to stay loaded for the whole encode, but it worked. The rescue attempts didn't save every problem disc, though, and when a disc turns out to be a lost cause, we skip it and keep the queue moving.

Even though some of those attempts didn't pan out, they did lead to a more robust process. The full-decode integrity check now runs before anything gets deployed to Jellyfin, so a file with a bad read doesn't quietly end up in the library. When a disc fails, the bot stops and asks whether to retry or move on, rather than pushing a broken file through. The cheap drive is still the weak link, but a bad disc no longer turns into a bad file in Jellyfin.

## Day to day

Once I trusted the scripts, the day-to-day routine got about as simple as it could be. I drop a disc in the USB drive, text Grok Bot from my phone, and wait for the episode or movie to show up in the Jellyfin app on the projector. When the bot tells me the drive is free, I swap in the next disc, and if Windows loses track of the drive, I unplug and replug the USB cable. That's most of my role now.

## Beyond ripping: library layout and an ad-free projector

Getting the discs ripped was only half of what made the living room setup pleasant to use. I also had the bot tune Jellyfin's presentation a bit, which is the kind of small layout and styling work that gets tedious when you're clicking through admin screens on a cracked laptop.

The projector itself needed some attention too. The projector stick shipped with a stock Android TV launcher full of promoted rows, and around certain holidays those home screen ads drift into horror movie territory, which isn't what you want when the kids are looking for cartoons. Working from the Jellyfin laptop, the bot scanned the local network, found the Epson Android TV stick, connected over ADB, disabled the bloat we don't use, and set Projectivy Launcher as the default home screen. The spammy rows are gone, and Jellyfin is one click away.

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-projectivy-home.jpg' | relative_url }}" alt="Projectivy Launcher home screen on the projector with a small grid of app icons" width="1400" height="788" loading="lazy" decoding="async">
<figcaption class="post-figure__caption">The projector home screen after switching to Projectivy Launcher: eight apps, zero promoted rows.</figcaption>
</figure>

## Takeaway

Looking back, this felt less like "AI magic" and more like handing a messy home lab problem to a very capable helper. The bot did the research, wrote the scripts, ran the overnight jobs, and figured out problems on its own, while I mostly stepped in for the parts that needed someone physically there, like swapping a disc, freeing a stuck drive, or tapping OK on the TV remote.

I've heard the term **"meat proxy"** used for this kind of arrangement, and I think it's very apt for my role on a project like this. The AI did everything on its own, exploring and problem solving along the way, and I'm really only involved because it needs a set of hands in the real world.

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

My family does not chase every new streaming release. We cycle through a list of movies and shows we already know we like. When we do want something new, it is often not on whichever service we happen to pay for that month, and we end up renting or buying it anyway. We also own a pile of DVDs and Blu-rays. It was time to make those discs easy to watch on the smart projector in the living room, which runs Android TV and has a solid Jellyfin client.

## Why Jellyfin

I looked at the usual self-hosted options and Jellyfin checked the most boxes with the least fuss. The UI is simple. There are no ads baked into the experience, no tie-ins to other platforms, and no slow creep toward another subscription tier. Plex fans can keep Plex. I was looking at you, Plex, when I picked Jellyfin.

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-tv-home.jpg' | relative_url }}" alt="Jellyfin home screen on a living-room projector with Next up and Continue watching rows" width="1400" height="788" loading="lazy" decoding="async">
<figcaption class="post-figure__caption">Jellyfin on the living-room projector: ripped discs under Next up and Continue watching, with no ads or upsells.</figcaption>
</figure>

## The hardware, and handing the laptop to Grok Bot

Jellyfin lives on an older laptop with a crack down the screen. Such is life with kids. I started setting up ripping by hand right around when I began experimenting with Grok Bot. After a few evenings of babysitting MakeMKV and an encoder, it clicked that I could give the bot access to that machine and let it take over most of the heavy lifting.

I spun up a dedicated Grok Bot for the job and gave it what it needed on the laptop: portable MakeMKV, Jellyfin's bundled FFmpeg and ffprobe, and a folder structure that matches how we browse the library. From then on the bot could reach in, run jobs, verify output, and ping me on my phone when it needed a physical nudge.

## Format and subtitle testing

I did not want to re-rip the collection twice, so we spent real time on encode settings and subtitle behavior before batching dozens of discs.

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

Soft subtitles turned out to matter more than I expected. After the kids go to bed we often watch with the volume low. Toggleable English subs beat burned-in text that you cannot turn off during daytime rewatches with the kids.

## Automated ripping workflow

Grok Bot wrote detached PowerShell scripts around the tools instead of one giant interactive session. The flow is boring on purpose, which is what you want when you are feeding it disc after disc.

MakeMKV pulls titles off the USB drive. TheDiscDB and TMDb help map disc titles to real episode names so "Title 7" becomes the correct season and episode in the library. FFmpeg transcodes into the MKV spec above. A full-decode damage checker catches glitches before files land in Jellyfin; for scratched discs there is a slower recovery path in the spirit of `ddrescue` before we give up. When an episode passes verification, raw intermediates get deleted automatically so the laptop's small SSD does not fill up.

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-pipeline.svg' | relative_url }}" alt="Pipeline diagram: USB disc, MakeMKV with TheDiscDB and TMDb, FFmpeg, damage check, cleanup, Jellyfin server, and Projectivy on the projector" width="720" height="300" loading="lazy" decoding="async">
<figcaption class="post-figure__caption">End-to-end pipeline the bot runs on the Jellyfin laptop.</figcaption>
</figure>

Not every disc cooperates. Some Blu-rays fail at the same timestamp no matter how gently you clean them. The bot tries the slow rescue pass, stops before the USB bridge hangs again, and asks whether to move on. One long movie was too big to stage as a raw rip on disk; the bot encoded straight from the disc so the drive had to stay loaded for the whole job, but it worked. When a disc is a lost cause, we skip it and keep the queue moving.

## Day to day

Once the scripts were trusted, the routine got stupidly simple. Drop a disc in the USB drive, text Grok Bot from my phone, and wait for the episode or movie to show up in the Jellyfin app on the projector. Swap discs when the bot says the drive is free. Unplug and replug the hub when Windows decides to lose the drive. Click Install on the remote when something on the projector side needs a human button press. That is most of my role now.

## Beyond ripping: library layout and an ad-free projector

Ripping was only half the living-room win. I also had the bot tune Jellyfin's presentation a bit, the kind of small layout and style tweaks that are tedious when you are clicking through admin screens on a cracked laptop.

The projector stick shipped with a stock Android TV launcher full of promoted rows. Around certain holidays the home screen ads drift into horror movie territory, which is not what you want when kids are navigating to cartoons. From the Jellyfin laptop the bot scanned the local network, found the Epson Android TV stick, connected over ADB, disabled the bloat we do not use, and set Projectivy Launcher as the default home screen. The spammy rows are gone. Jellyfin is one click away.

<figure class="post-figure" markdown="0">
<img src="{{ '/assets/img/jellyfin-projectivy-home.jpg' | relative_url }}" alt="Projectivy Launcher home screen on the projector with a small grid of app icons" width="1400" height="788" loading="lazy" decoding="async">
<figcaption class="post-figure__caption">The projector home screen after switching to Projectivy Launcher: eight apps, zero promoted rows.</figcaption>
</figure>

## Takeaway

This felt less like "AI magic" and more like hiring a super knowledgeable intern, then tossing them at a messy home lab problem. They do the research, write the scripts, run the overnight jobs, and guide you whenever the job still needs hands: swapping a disc, freeing a stuck drive, tapping OK on the TV remote.

People will need a phrase for that split, where the agent is the brain and you are the reliable pair of hands on the other end of the chat. **Meat proxy** is the term I have started using. You will probably hear it more as agents move from demos into chores people actually avoid.
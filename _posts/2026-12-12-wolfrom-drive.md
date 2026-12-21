---
layout: post-wolfrom
title: Designing a Wolfrom drive with AI
description: I tested what an AI agent can build in 3D CAD by having Gizmo design a 50:1 print-in-place Wolfrom drive while I directed everything from my phone.
date: 2026-12-12
permalink: /blog/wolfrom-drive/
nav: blog
thumb: /wolfrom-drive/assets/photos/04-handle-closeup.jpg
---

<section class="section" id="setup" aria-labelledby="setup-heading">
<h2 id="setup-heading">The setup</h2>
<p>I used Grok Bot with SolidCraft, an open-source CAD program it controls through an MCP connector. I set up a bot just for CAD work and named it Gizmo.</p>
</section>

<section class="section" id="first-draft" aria-labelledby="first-draft-heading">
<h2 id="first-draft-heading">The first draft</h2>
<p>This was my whole first prompt:</p>
<blockquote class="pull-quote">
<p>"Please design a wolfram drive demo toy that is print in place and shows off how it works. Use herringbone gears and shoot for a 50:1 ratio. Make it hand crank able with some clear indicator of rotation on the output."</p>
</blockquote>
<p>About half an hour later Gizmo had a model. It ran the gear math, built the parts, checked for collisions, and sent me screenshots. The ratio came out at exactly 50:1.</p>
<figure class="draft-figure cad-figure" markdown="0"><img src="/wolfrom-drive/assets/cad/first-draft.png" alt="Gizmo's first rough render of the Wolfrom drive" width="514" height="438" loading="lazy" decoding="async"><figcaption>Gizmo's first draft</figcaption></figure>
<p>Then I had it check the clearances:</p>
<blockquote class="pull-quote">
<p>"I want you to review what people recommend as best practice for this printer for clearances"</p>
</blockquote>
<p>It adjusted the gaps between moving parts so they wouldn't fuse together during the print.</p>
</section>

<section class="section" id="fixing-handle" aria-labelledby="fixing-handle-heading">
<h2 id="fixing-handle-heading">Fixing the handle</h2>
<p>The crank took the most work. On the first version the round shaft ran straight into a flat bar with a hard corner. It worked, but it looked like two parts jammed together. So I asked for this:</p>
<blockquote class="pull-quote">
<p>"I would like a test which is a revision to the wolfrom toy where the transition to the angled crank arm I'd smoothed out, like lofted sections."</p>
</blockquote>
<p><em>Yes, I know about the spelling and grammar. I dictated that by voice, left it as is, and let the AI figure it out.</em></p>
<p>The first loft was smoother, but there was a bulb where the shaft turned into the arm. Gizmo fixed the top end on its own; the bulb was still there. So I got more specific:</p>
<blockquote class="pull-quote">
<p>"Please get rid of the weird bulge and make the transitions across both top and bottom much smoother like automotive level looking good"</p>
</blockquote>
<p>Gizmo rebuilt the whole crank as one continuous shape, and it still prints without supports.</p>

<div class="handle-strip" markdown="0" aria-label="Handle revision stages">
<figure>
<img src="/wolfrom-drive/assets/cad/handle-rev-1-revB-sharp-joint.png" alt="First version crank: round shaft meets a flat angled bar with a hard corner" width="900" height="700" loading="lazy" decoding="async">
<figcaption>The first version</figcaption>
</figure>
<figure>
<img src="/wolfrom-drive/assets/cad/handle-rev-2-loft-draft1-bulge.png" alt="First loft: smooth tube with a bulb at the shaft-to-arm transition" width="900" height="700" loading="lazy" decoding="async">
<figcaption>First loft</figcaption>
</figure>
<figure>
<img src="/wolfrom-drive/assets/cad/handle-rev-3-loft-draft2.png" alt="Second loft: top flares into the knob; lower bulb remains" width="900" height="700" loading="lazy" decoding="async">
<figcaption>Second loft</figcaption>
</figure>
<figure>
<img src="/wolfrom-drive/assets/cad/handle-rev-4-revC-final.png" alt="Final crank: one continuous curve from shaft to knob" width="900" height="700" loading="lazy" decoding="async">
<figcaption>Final</figcaption>
</figure>
</div>
</section>

<section class="section" id="printing" aria-labelledby="printing-heading">
<h2 id="printing-heading">Printing it</h2>
<p>I never opened a slicer. I turned on developer mode on my Bambu Lab P1S and told Grok Bot to find the printer on my home network using its access to a computer at home. It found the printer, figured out how to talk to the AMS, and told me which filaments were loaded. I picked the white with red it recommended, and it did the rest.</p>
</section>

<section class="section" id="photos" aria-labelledby="gallery-heading">
<h2 id="gallery-heading">Photos</h2>
<div class="photo-set" markdown="0">
<div id="gallery" class="gallery"></div>
<figure class="rotation-wrap"><img src="/wolfrom-drive/assets/rotation.gif" alt="A hand turns the red crank as the Wolfrom drive gears rotate" width="480" height="854" decoding="async"><figcaption>Turning the crank.</figcaption></figure>
</div>
</section>

<section class="section" id="takeaway" aria-labelledby="takeaway-heading">
<h2 id="takeaway-heading">What I think</h2>
<p>I was really impressed with the 3D modeling. I can see this being how a lot of early layout and concept work gets done.</p>
</section>

<section class="section" id="try-it" aria-labelledby="try-heading">
<h2 id="try-it-heading">Try it yourself</h2>
<p>Spin the model around, or download the STEP file and print your own.</p>
<div class="viewer-panel" markdown="0" aria-labelledby="viewer-title">
<div class="viewer-panel__head">
<p id="viewer-title">3D view</p>
<div class="viewer-panel__actions">
<a class="btn" href="/wolfrom-drive/assets/wolfrom-drive-step.zip" download="wolfrom-drive-step.zip">Download STEP (11.3&nbsp;MB zip)</a>
</div>
</div>
<div id="viewer-slot" class="viewer-slot">
<img class="viewer-fallback" src="/wolfrom-drive/assets/wolfrom-drive-glb-preview.png" width="512" height="512" alt="" aria-hidden="true" decoding="async">
<p class="sr-only viewer-fallback-label">Loading interactive 3D model…</p>
</div>
<p class="viewer-hint">Drag to rotate · scroll or pinch to zoom · white and red match the AMS print</p>
</div>
</section>
---
title: Home
layout: home
nav_order: 1
---

<section class="w hero">
  <h1>Tim<br><span>Smith</span></h1>
  <div class="hero-row">
    <p class="lede">So I'm an IT student, and I'm mostly into networking and security. Basically, this is where I write up the labs I build and what I learned from them.</p>
    <div class="facts">
      <div><b>CCNA</b>April 2026</div>
      <div><b>1.0.0</b>LoNSeMonSy</div>
      <div><b>Dec 2</b>Demo Day 2026</div>
    </div>
  </div>
</section>

<section class="w sec" id="lonsemonsy">
  <p class="kick">Capstone &middot; CPSC 354 + 355 &middot; Demo Day Dec 2, 2026</p>
  <div class="lon-head">
    <img class="lon-shield" src="{{ '/assets/images/capstone/lonsemonsy-shield.png' | relative_url }}" alt="" data-no-lightbox="true" width="214" height="181">
    <h2 class="lon-mark"><img src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95"></h2>
  </div>
  <div class="cols">
    <div>
      <p>So LoNSeMonSy is security monitoring for small networks, like a small office that doesn't have an IT person. The customer only needs a router and a computer running Ubuntu, which is a free operating system. They run one command, answer a few questions, and the script does the rest.</p>
      <p class="done"><b>{{ site.data.progress.value }}%</b> {{ site.data.progress.status }}</p>
    </div>
    <div>
      <p>Wazuh is the part that actually catches attacks. If someone keeps guessing passwords, the firewall blocks them for 10 minutes. Suricata catches port scans, which is basically somebody checking which doors on your network are open. NetAlertX spots new devices, Grafana shows the alarms and emails them out, and our local AI breaks down each serious alarm.</p>
      <p class="actions">
        <a class="btn" href="{{ site.lonsemonsy_repo }}">Code on GitHub</a>
        <a class="btn alt" href="#slides">Demo Day slides</a>
        <a class="btn alt" href="{{ '/capstone-project.html' | relative_url }}">More</a>
      </p>
    </div>
  </div>
  {% include lonsemonsy-media.html %}
</section>

<section class="w sec" id="slides">
  <p class="kick">The slides we presented</p>
  <h2 class="big">Demo Day</h2>
  {% include slides.html %}
</section>

<section class="w sec" id="projects">
  <p class="kick">Projects and labs</p>
  <h2 class="big">Labs</h2>
  <div class="list">
    {% for p in site.data.projects %}{% if p.status == "connected" and p.port != "Gi0/1" %}
    <a href="{{ p.url | relative_url }}"><small>{{ p.date }}</small><span>{{ p.name }}</span><small class="tags">{{ p.tags }}</small></a>
    {% endif %}{% endfor %}
  </div>
  <p class="more">More in the <a href="{{ '/homelab-overview.html' | relative_url }}">homelab overview</a>, the <a href="{{ '/proxmox-homelab/' | relative_url }}">Proxmox pages</a>, and <a href="{{ '/mistakes/' | relative_url }}">mistakes I've made</a>.</p>
</section>

<section class="w sec resume" id="resume">
  <h2 class="big">Resume</h2>
  <p class="actions">
    <a class="btn" href="{{ site.resume | relative_url }}" target="_blank" rel="noopener">Open PDF</a>
    <a class="btn alt" href="{{ site.resume | relative_url }}" download>Download</a>
  </p>
</section>

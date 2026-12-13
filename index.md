---
title: Home
layout: default
nav_order: 1
hide_crumbs: true
---

# Hi, I'm Tim!

<p class="intro">I'm an IT student graduating in 2027. I'm into networking and security, and this is where I write up the labs I build and what I learned.</p>

<p class="actions">
  <a class="btn main" href="{{ site.resume | relative_url }}" target="_blank" rel="noopener">Resume</a>
  <a class="btn" href="{{ site.github }}">GitHub</a>
  <a class="btn" href="{{ site.linkedin }}">LinkedIn</a>
</p>

## Latest update

<div class="update">
  <b>December 2026</b>
  <p>LoNSeMonSy and NotAFluke are both done, and we showed them off at Demo Day. I'm still planning on developing LoNSeMonSy as my side project, but now I get to work on it at my own pace and add the things we didn't have time for during the semester.</p>
  <p>Here are the posters we made for Demo Day. Click one to see it full size.</p>
  <div class="posters">
    <figure><img src="{{ '/assets/media/posters/lonsemonsy-poster.jpg' | relative_url }}" alt="LoNSeMonSy Demo Day poster" width="2400" height="1800" loading="lazy"><figcaption>LoNSeMonSy</figcaption></figure>
    <figure><img src="{{ '/assets/media/posters/notafluke-poster.jpg' | relative_url }}" alt="NotAFluke Demo Day poster" width="2400" height="1800" loading="lazy"><figcaption>NotAFluke</figcaption></figure>
  </div>
</div>

<h2 class="h-try">LoNSeMonSy <a class="try-now" href="{{ '/capstone-project/try-it.html' | relative_url }}">&#9654; Try it now</a><a class="try-now blog" href="{{ '/capstone-project.html' | relative_url }}">Read the full blog</a></h2>

<div class="lon-head">
  <img class="shield" src="{{ '/assets/images/capstone/lonsemonsy-shield.png' | relative_url }}" alt="" data-no-lightbox="true" width="214" height="181">
  <img class="mark logo-light" src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95">
  <img class="mark logo-dark" src="{{ '/assets/images/capstone/lonsemonsy-wordmark-dark.png' | relative_url }}" alt="" data-no-lightbox="true" width="395" height="95">
</div>

This is LoNSeMonSy, the capstone I built with Avery and Logan. It's a security monitoring system for small networks, like a small office that doesn't have an IT person. You run one command on an Ubuntu computer, answer a few setup questions, and the script installs and sets up the rest.

Wazuh watches for attacks, and if someone keeps guessing passwords it blocks them for 10 minutes. Suricata catches port scans, NetAlertX flags any new device that joins the network, and a local AI writes up each serious alarm in plain English.

<div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
  <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
  <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
  <p class="meter-note">{{ site.data.progress.status }}</p>
</div>

<p class="actions">
  <a class="btn main" href="{{ '/capstone-project.html' | relative_url }}">More about LoNSeMonSy</a>
  <a class="btn" href="{{ site.lonsemonsy_repo }}">Code on GitHub</a>
</p>

<h2 class="h-try">NotAFluke <a class="try-now" href="{{ '/notafluke/try-it.html' | relative_url }}">&#9654; Try it now</a><a class="try-now blog" href="{{ '/notafluke.html' | relative_url }}">Read the full blog</a></h2>

<div class="lon-head"><img src="{{ '/assets/images/notafluke/notafluke-logo.png' | relative_url }}" alt="Not A Fluke logo" data-no-lightbox="true" width="512" height="341" style="width: 200px;"></div>

This is NotAFluke, my other capstone, built with Chris, Matt and Zach. It's a network tester like a Fluke, but it runs on a Raspberry Pi with a 7" touch screen. You plug it into a network drop and it shows you the switch, port, VLAN and PoE, then tests DNS, ping and speed.

{% include meter.html value=100 status="All done, we presented it at Demo Day." %}

<p class="actions">
  <a class="btn main" href="{{ '/notafluke/try-it.html' | relative_url }}">Try the simulator</a>
  <a class="btn" href="{{ '/notafluke.html' | relative_url }}">More about NotAFluke</a>
  <a class="btn" href="https://github.com/chrisf2020/Not-A-Fluke">Code on GitHub</a>
</p>

## Labs

<ul class="list">
  {% for p in site.data.projects %}{% if p.status == "connected" and p.port != "Gi0/1" %}
  <li><a href="{{ p.url | relative_url }}"><span>{{ p.name }}</span><small>{{ p.date }}</small></a></li>
  {% endif %}{% endfor %}
</ul>

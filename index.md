---
title: Home
layout: default
nav_order: 1
hide_crumbs: true
---

# Hi, I'm Tim

<p class="intro">I'm an IT student graduating in 2027. I'm into networking and security, and this is where I write up the labs I build and what I learned.</p>

<p class="actions">
  <a class="btn main" href="{{ site.resume | relative_url }}" target="_blank" rel="noopener">Resume</a>
  <a class="btn" href="{{ site.github }}">GitHub</a>
  <a class="btn" href="{{ site.linkedin }}">LinkedIn</a>
</p>

## Latest update

<p class="update"><b>December 2026</b>LoNSeMonSy is done. Avery, Logan and I showed it at CPSC 355 Demo Day on December 2.</p>

<h2 class="h-try">LoNSeMonSy <a class="try-now" href="{{ '/capstone-project/try-it.html' | relative_url }}">&#9654; Try it now</a><a class="try-now blog" href="{{ '/capstone-project.html' | relative_url }}">Read the full blog</a></h2>

<div class="lon-head">
  <img class="shield" src="{{ '/assets/images/capstone/lonsemonsy-shield.png' | relative_url }}" alt="" data-no-lightbox="true" width="214" height="181">
  <img class="mark logo-light" src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95">
  <img class="mark logo-dark" src="{{ '/assets/images/capstone/lonsemonsy-wordmark-dark.png' | relative_url }}" alt="" data-no-lightbox="true" width="395" height="95">
</div>

My capstone with Avery and Logan. It's security monitoring for small networks, like a small office with no IT person. You run one command on an Ubuntu computer, answer a few questions, and the script sets everything up.

Wazuh catches attacks and blocks anyone who keeps guessing passwords for 10 minutes. Suricata catches port scans, which is somebody checking which doors on your network are open. NetAlertX spots new devices, and a local AI explains each serious alarm in plain words.

<div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
  <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
  <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
  <p class="meter-note">{{ site.data.progress.status }}</p>
</div>

Grafana is the main screen. **The box below is a simulation of our real Grafana, with fake data.**

{% include lonsemonsy-sim.html %}

<p class="actions">
  <a class="btn main" href="{{ '/capstone-project.html' | relative_url }}">More about LoNSeMonSy</a>
  <a class="btn" href="{{ site.lonsemonsy_repo }}">Code on GitHub</a>
</p>

<h2 class="h-try">NotAFluke <a class="try-now" href="{{ '/notafluke/try-it.html' | relative_url }}">&#9654; Try it now</a><a class="try-now blog" href="{{ '/notafluke.html' | relative_url }}">Read the full blog</a></h2>

<div class="lon-head"><img src="{{ '/assets/images/notafluke/notafluke-logo.png' | relative_url }}" alt="Not A Fluke logo" data-no-lightbox="true" width="512" height="341" style="width: 200px;"></div>

My other capstone. It's a network tester like a Fluke, but it runs on a Raspberry Pi with a 7" touch screen. Plug it into a drop and it shows the switch, port, VLAN and PoE, then tests DNS, ping and speed.

{% include meter.html value=100 status="All done! We presented it at Demo Day at our poster session." %}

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

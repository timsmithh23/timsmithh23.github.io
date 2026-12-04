---
title: LoNSeMonSy
parent: Capstone Projects
layout: default
nav_order: 1
has_children: true
description: LoNSeMonSy, a local network security monitoring system.
---

<p class="wordmark-plate"><img class="logo-light" src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95"><img class="logo-dark" src="{{ '/assets/images/capstone/lonsemonsy-wordmark-dark.png' | relative_url }}" alt="" data-no-lightbox="true" width="395" height="95"></p>

# Capstone Project: LoNSeMonSy

LoNSeMonSy (Local Network Security Monitoring System) is the capstone my teammates Avery, Logan and I built over two semesters of Software Engineering, CPSC 354 and 355.

<div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
  <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
  <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
  <p class="meter-note">{{ site.data.progress.status }}</p>
</div>

## What it does

LoNSeMonSy turns one Ubuntu computer into a security monitor for a small network. You run one command, answer a few questions, and the script runs through 10 steps on its own. When it's done, it shows your logins and sends a test alarm so you know it works.

- **Wazuh** catches attacks. If someone keeps guessing passwords, the firewall blocks them for 10 minutes.
- **Suricata** catches port scans, which is somebody checking which doors on your network are open.
- **NetAlertX** spots new devices on the network.
- **Grafana** is the main screen. It shows the alarms and emails them out.
- **Local AI** explains each serious alarm: what happened, how serious it is, and what to do.
- **Backups** run every night on the server, with an optional copy in the cloud.

## Try it

This is a copy of our Grafana screen with made-up data. Click through the pages, hit **Run lsmsy test** to set off a test alarm, and **Reset** to start over.

{% include lonsemonsy-sim.html %}

## The real thing

These are the real pages from our own server.

{% include grafana-tabs.html %}

## The install and alarms

{% include lonsemonsy-media.html %}

## Get it

The code is on our [GitHub page]({{ site.lonsemonsy_repo }}). It installs with one command on Ubuntu 22.04 or 24.04:

```bash
git clone https://github.com/LoNSeMonSy/Main.git lonsemonsy && cd lonsemonsy
sudo ./setup/setup.sh
```

## More

- [From Pitch to Demo Day]({{ '/capstone-project/pitch.html' | relative_url }}): the pitch from the spring and the slides from Demo Day
- [Network Topology]({{ '/capstone-project/network-topology.html' | relative_url }}): our lab and what a customer's network looks like

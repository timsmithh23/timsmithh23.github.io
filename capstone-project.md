---
title: Capstone Project
layout: default
nav_order: 2
has_children: true
description: LoNSeMonSy, a local network security monitoring system.
---

<p class="wordmark-plate"><img src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95"></p>

# Capstone Project: LoNSeMonSy

So LoNSeMonSy (Local Network Security Monitoring System) is the capstone my teammates Avery, Logan and I built over two semesters of Software Engineering, CPSC 354 and 355.

## Project Progress

**Current Status:** {{ site.data.progress.status }}

<div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
  <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
  <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
</div>

## What it does

Basically, LoNSeMonSy turns one computer running Ubuntu into a security monitor for a small network. The customer runs one command, answers a few questions, and the script runs through 10 steps on its own. When it's done, it shows their logins and sends a test alarm, so they know it works on day one.

- **Wazuh** is the part that actually catches attacks. If someone keeps guessing passwords, the firewall blocks that address for 10 minutes.
- **Suricata** catches port scans. A port scan is basically somebody checking which doors on your network are open.
- **NetAlertX** spots new devices on the network.
- **Grafana** is the main screen. It shows the alarms and emails them out.
- **Local AI** breaks down each serious alarm: what happened, how serious it is, and what to do.
- Local backups are on by default. Cloud backups are optional, but we recommend them, because you don't want all your eggs in one basket.

## Get it

The code is on our GitHub page: [LoNSeMonSy/Main]({{ site.lonsemonsy_repo }}). The whole install comes down to one command, on Ubuntu 22.04 or 24.04:

```bash
git clone https://github.com/LoNSeMonSy/Main.git lonsemonsy && cd lonsemonsy
sudo ./setup/setup.sh
```

## Demo Day

So here's what it looks like, and the slides we presented on December 2.

{% include lonsemonsy-media.html %}

{% include slides.html %}

## Earlier in the project

The pages below are from earlier in the project: the pitch I gave the class, and how our team got into the lab remotely.

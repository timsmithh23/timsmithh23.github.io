---
title: Capstone Project
layout: default
nav_order: 2
has_children: true
description: LoNSeMonSy, a local network security monitoring system.
---

<img src="{{ '/assets/images/capstone/LoNSeMonSy Logo.png' | relative_url }}" alt="LoNSeMonSy Logo" data-no-lightbox="true" style="width: 220px; height: auto; display: block; margin: 0 0 1.5rem; border: 1px solid #000;" />

# Capstone Project: LoNSeMonSy

LoNSeMonSy (Local Network Security Monitoring System) is the capstone my teammates Avery, Logan and I built over two semesters of Software Engineering (CPSC 354 and 355).

## Project Progress

**Current Status:** {{ site.data.progress.status }}

<div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
  <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
  <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
</div>

## What it does

LoNSeMonSy turns one Ubuntu server into a security monitor for a small network. One script installs and sets up everything:

- **Wazuh** watches the computers, and blocks an IP for 10 minutes when it keeps failing to log in
- **Suricata** catches port scans
- **NetAlertX** finds new devices on the network
- **Grafana** is the main screen: alarms, devices, vulnerabilities, audit and system health, with email alarms
- **AI alarm explainer**: a small model running on the local network writes a plain-English note for each serious alarm
- Nightly backups, an update check, and remote access over Tailscale

## Get it

The code is on GitHub: [LoNSeMonSy/Main]({{ site.lonsemonsy_repo }}). To install on Ubuntu 22.04 or 24.04:

```bash
git clone https://github.com/LoNSeMonSy/Main.git lonsemonsy && cd lonsemonsy
sudo ./setup/setup.sh
```

The pages below are from earlier in the project: the pitch I gave the class and how our team reached the lab remotely.

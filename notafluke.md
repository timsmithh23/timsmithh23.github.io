---
title: NotAFluke
layout: default
parent: Capstone Projects
nav_order: 2
try_url: /notafluke/try-it.html
description: NotAFluke, a network tester on a Raspberry Pi with a touch screen. 
---

<div class="lon-head"><img src="{{ '/assets/images/notafluke/notafluke-logo.png' | relative_url }}" alt="Not A Fluke logo" data-no-lightbox="true" width="512" height="341" style="width: 240px;"></div>

# NotAFluke

NotAFluke is my other capstone, with Chris, Matt and Zach. It's a network tester like a Fluke, but it runs on a Raspberry Pi with a 7" touch screen. You plug it into an Ethernet drop and it tells you what's on the other end and how good the connection is.

{% include meter.html value=100 status="All done! We presented it at Demo Day at our poster session." %}

## What it checks

- **Switch**: the switch name, port, VLAN, voice VLAN and PoE, from CDP or LLDP. On a router or a plain switch it says "No managed switch".
- **Network**: the Pi's IP, gateway, DHCP server and lease.
- **DNS**: which DNS server the network hands out and how fast it answers.
- **Ping**: 20 pings to 1.1.1.1 for latency, jitter and packet loss.
- **Speed**: download and upload with a speed graph, plus a score for streaming, gaming and video calls.
- **Wi-Fi**: nearby networks with signal, band, security and a rough distance, a channel map with the best channel to use, and the same speed test over Wi-Fi.
- **History**: every scan gets saved, with a speed history graph per switch or Wi-Fi network.
- **QR code**: scan it with your phone to get the results as a PDF.

## How it works

The app is Python with Tkinter for the screen. It uses lldpd for LLDP, Scapy to catch CDP and DNS traffic, speedtest-cli for the speed test and iw for the Wi-Fi scan. The `notafluke` command installs everything, starts the app when the Pi boots and calibrates the touch screen. It runs on Pi OS or Debian, so we could test it on a VM too.

## How we made it

Chris, Matt, Zach and I built it together using Claude Code. We tested and checked everything by hand on the Pi to make sure it worked and there wasn't any slop code causing vulnerabilities.

<p class="actions">
  <a class="btn" href="https://github.com/chrisf2020/Not-A-Fluke">Code on GitHub</a>
</p>

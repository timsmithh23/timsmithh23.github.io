---
title: Network Topology
layout: default
parent: LoNSeMonSy
grand_parent: Capstone Projects
nav_order: 2
---

# Network Topology

## Our project

![Our project topology: remote access through Tailscale]({{ '/assets/images/capstone/project-topology.webp' | relative_url }})

Everything for the project ran on my home network. The T-Mobile router connects to a layer 3 switch, and the switch connects the main server, the backup server and a Raspberry Pi. I'm plugged in directly. Avery and Logan get in from home through Tailscale, a VPN, so none of the servers are open to the internet.

The backup server backs up all the devices and sends a copy to AWS.

## A customer's network

![A customer's network with LoNSeMonSy]({{ '/assets/images/capstone/customer-topology.jpg' | relative_url }})

A customer only needs two things: the router or modem they already have, and a computer that runs Ubuntu. LoNSeMonSy goes on that computer and watches every other device on the network. A network switch is optional.

Backups are kept on the server, and a cloud copy is optional. Over the internet it only gets updates from our GitHub page and sends alarm emails through Gmail.

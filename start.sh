#!/bin/bash

proot-distro login ubuntu
cloudflared tunnel --url http://localhost:3000

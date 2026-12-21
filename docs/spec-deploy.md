Deploy process:
Code will run on VPS with Ubuntu. Node server will serve both the page and Socket.io connection at one address. Node use 3000 port and reads it from environment variable. In front of Node stand reverse proxy which handles HTTPS. The proxy must forward WebSocket traffic. HTTPS gets from domain name and a certificate is issued for the domain name. Caddy obtains and renews the certificate, and ports 80 and 443 must be open for that  
Server restarts after a crash or reboot with process manager (systemd). Open ports: 22, 80, 443. 
Update flow: pull from github, install, build, restart.

Today I use a tunnel instead of a VPS and a proxy.
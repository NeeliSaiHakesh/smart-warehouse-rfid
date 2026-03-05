# 🌐 Universal Access Guide – Open on Any Device

This guide is for anyone who wants to **access the app from any device** (Windows PC, MacBook, iPhone, Android, iPad, etc.) connected to the same WiFi as the host Mac.

---

## ✅ Requirements

- The **host Mac** must be running both the backend and frontend (see `01-mac-terminal-guide.md`)
- All devices **must be on the same WiFi network**
- You need the **host Mac's local IP address** (the host Mac operator can share this)

---

## 🔍 What URL to Open

| Device | URL to open in browser |
|--------|------------------------|
| Host Mac (local) | `http://localhost:5173` |
| Any other device on WiFi | `http://10.106.7.156:5173` |

> **Note:** If the IP `10.106.7.156` doesn't work, the host Mac operator should run:
> ```bash
> ifconfig | grep "inet " | grep -v 127.0.0.1
> ```
> and share the IP shown (it starts with `192.168.` or `10.`).

---

## 📱 Device-by-Device Instructions

### iPhone / iPad
1. Connect to the **same WiFi** as the host Mac
2. Open **Safari** (or any browser)
3. Type in the address bar: `http://10.106.7.156:5173`
4. Tap **Go**

### Android Phone / Tablet
1. Connect to the **same WiFi** as the host Mac
2. Open **Chrome** (or any browser)
3. Type in the address bar: `http://10.106.7.156:5173`
4. Tap **Enter**

### Windows Laptop / PC
1. Connect to the **same WiFi** as the host Mac
2. Open **Chrome / Edge / Firefox**
3. Type in the address bar: `http://10.106.7.156:5173`
4. Press **Enter**

### Another Mac / MacBook
1. Connect to the **same WiFi** as the host Mac
2. Open any browser
3. Type: `http://10.106.7.156:5173`
4. Press **Enter**

---

## ❌ Troubleshooting

### "This site can't be reached" / Connection refused

**Check 1 – Is the host Mac running both servers?**  
The host Mac must have TWO terminal windows open and running:
- `node index.js` (backend)
- `npm run dev` (frontend)

**Check 2 – Are you on the same WiFi?**  
Both devices must be on the exact same WiFi network. Mobile data or a different network won't work.

**Check 3 – Is the IP correct?**  
The host Mac IP changes when it reconnects to WiFi. Ask the host Mac user to run:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```
and share the new IP.

**Check 4 – macOS Firewall blocking?**  
On the host Mac, go to:
```
System Settings → Network → Firewall → Turn Off
```

**Check 5 – Wrong port?**  
The frontend is always on port 5173. If that was busy when it started, Vite may have used 5174, 5175, etc.  
Check the terminal output — it shows the exact URL:
```
  ➜  Network: http://10.106.7.156:5174/   ← use THIS port
```

---

## 🔐 Logging In

Use any of the demo accounts:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | super@warehouse.demo | super123 |
| Delhi Admin | delhi.admin@warehouse.demo | delhi123 |
| Hyderabad Admin | hyderabad.admin@warehouse.demo | hyd123 |
| Bangalore Admin | bangalore.admin@warehouse.demo | blr123 |
| Mumbai Admin | mumbai.admin@warehouse.demo | mumbai123 |
| Chennai Admin | chennai.admin@warehouse.demo | chennai123 |
| Staff (Delhi) | staff.delhi@warehouse.demo | staffdelhi |
| Staff (Hyderabad) | staff.hyderabad@warehouse.demo | staffhyd |
| Staff (Chennai) | staff.chennai@warehouse.demo | staffchn |
| Staff (Mumbai) | staff.mumbai@warehouse.demo | staffmum |

---

## 📌 Quick Cheat Sheet for the Host Mac

```bash
# 1. Start backend (Terminal window 1)
cd /Users/saihakeshneeli/smart-warehouse-rfid/server && node index.js

# 2. Start frontend (Terminal window 2)
cd /Users/saihakeshneeli/smart-warehouse-rfid/client && npm run dev

# 3. Get your IP (Terminal window 3 – share this with others)
ifconfig | grep "inet " | grep -v 127.0.0.1

# 4. Open in your own browser
open http://localhost:5173
```

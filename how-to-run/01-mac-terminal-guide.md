# 🖥️ How to Run – Mac Terminal Guide

Full step-by-step guide using Mac Terminal commands only.

---

## 📋 Prerequisites (one-time setup)

Make sure you have Node.js installed. Check by running:

```bash
node -v
npm -v
```

If either command says "command not found", install Node.js from https://nodejs.org (download the LTS version).

---

## 📦 Step 1 – Install Dependencies (first time only)

Open Terminal and run these commands one at a time:

```bash
# Install backend dependencies
cd /Users/saihakeshneeli/smart-warehouse-rfid/server
npm install
```

```bash
# Install frontend dependencies
cd /Users/saihakeshneeli/smart-warehouse-rfid/client
npm install
```

---

## 🚀 Step 2 – Start the Backend Server

Open a **new Terminal window** (Cmd + N) and run:

```bash
cd /Users/saihakeshneeli/smart-warehouse-rfid/server
node index.js
```

✅ You should see:
```
Mock RFID backend running at http://localhost:4000
Also accessible on your network at http://<your-local-ip>:4000
```

> ⚠️ **Leave this Terminal window open.** Closing it stops the backend.

---

## 🌐 Step 3 – Start the Frontend (Vite)

Open a **second Terminal window** (Cmd + N) and run:

```bash
cd /Users/saihakeshneeli/smart-warehouse-rfid/client
npm run dev
```

✅ You should see:
```
VITE ready in ~300ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://10.x.x.x:5173/
```

> ⚠️ **Leave this Terminal window open too.** Closing it stops the frontend.

---

## 🌍 Step 4 – Find Your Local IP (for WiFi sharing)

Open a **third Terminal tab** (Cmd + T) and run:

```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

You'll see something like:
```
inet 10.106.7.156 netmask ...
```

The IP (`10.106.7.156` in this example) is the address other devices on your WiFi should use.

---

## 🌐 Step 5 – Open in Browser

```bash
# Open on this Mac
open http://localhost:5173

# Or open the network version (also works on this Mac)
open http://10.106.7.156:5173
```

---

## 🔁 How to Restart (if something breaks)

Kill any old processes occupying the ports, then restart:

```bash
# Kill whatever is on port 4000 and 5173
lsof -ti :4000 | xargs kill -9 2>/dev/null
lsof -ti :5173 | xargs kill -9 2>/dev/null
echo "Ports cleared!"
```

Then repeat Steps 2 and 3.

---

## 🛑 How to Stop Everything

In each Terminal window running the server/frontend, press:

```
Ctrl + C
```

---

## 🔥 macOS Firewall (if WiFi sharing still doesn't work)

If other devices can't connect, macOS Firewall may be blocking them.

```
System Settings → Network → Firewall → Turn Off
```

Or allow specific apps:
```
System Settings → Network → Firewall → Options → Allow Node
```

---

## 📝 Demo Login Accounts

| Role | Email | Password |
|------|-------|----------|
| Super Admin | super@warehouse.demo | super123 |
| Delhi Admin | delhi.admin@warehouse.demo | delhi123 |
| Hyderabad Admin | hyderabad.admin@warehouse.demo | hyd123 |
| Chennai Admin | chennai.admin@warehouse.demo | chennai123 |
| Bangalore Admin | bangalore.admin@warehouse.demo | blr123 |
| Mumbai Admin | mumbai.admin@warehouse.demo | mumbai123 |
| Staff (Delhi) | staff.delhi@warehouse.demo | staffdelhi |
| Staff (Hyderabad) | staff.hyderabad@warehouse.demo | staffhyd |
| Staff (Chennai) | staff.chennai@warehouse.demo | staffchn |
| Staff (Mumbai) | staff.mumbai@warehouse.demo | staffmum |

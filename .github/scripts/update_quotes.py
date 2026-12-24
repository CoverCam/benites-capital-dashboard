#!/usr/bin/env python3
"""Write quotes.json: latest price and day change for every symbol the site shows.

The site polls quotes.json (same origin, no key) and updates prices in place.
Run every 10 to 15 minutes during US market hours (GitHub Actions: .github/workflows/live-quotes.yml),
plus once after the 4 PM ET close so the day ends on the closing price.
Source: Yahoo Finance via yfinance (the same source as data.js). If Yahoo fails for a symbol,
the previous value is kept and marked stale, so the page falls back cleanly.
Usage: python3 update_quotes.py [out_path]
"""
import json, os, sys, datetime as dt
from zoneinfo import ZoneInfo

ET = ZoneInfo("America/New_York")
BOOK = {"HHH": 760, "UBER": 225, "SPY": 68}   # Personal book shares (Active Exposure)
WATCH = ["HHH", "JPM", "LMT", "MA", "MSFT", "NVDA", "PS", "RJF", "SPY", "TSM", "UBER", "V", "XLE", "XLP", "ORCL", "PLTR"]
SECTORS = ["XLK", "XLF", "XLV", "XLY", "XLC", "XLI", "XLP", "XLE", "XLU", "XLRE", "XLB"]
SNAP = ["BZ=F", "^TNX", "GC=F", "^VIX", "DX-Y.NYB"]
SYMS = list(dict.fromkeys(list(BOOK) + WATCH + SECTORS + SNAP))
OUT = sys.argv[1] if len(sys.argv) > 1 else "quotes.json"

def market_state(now):
    if now.weekday() >= 5: return "closed"
    m = now.hour * 60 + now.minute
    if m < 9 * 60 + 30: return "pre"
    if m < 16 * 60: return "open"
    return "closed"

def main():
    import yfinance as yf
    now = dt.datetime.now(ET)
    old = {}
    try: old = json.load(open(OUT)).get("q", {})
    except Exception: pass
    daily = yf.download(SYMS, period="10d", interval="1d", auto_adjust=False, progress=False, group_by="ticker", threads=True)
    intra = yf.download(SYMS, period="1d", interval="1m", auto_adjust=False, progress=False, group_by="ticker", threads=True, prepost=False)
    q = {}
    for s in SYMS:
        try:
            c = daily[s]["Close"].dropna()
            if len(c) < 2: raise ValueError("short")
            last_d = c.index[-1].date()
            price, t = float(c.iloc[-1]), None
            try:
                ic = intra[s]["Close"].dropna()
                if len(ic):
                    ts = ic.index[-1].tz_convert(ET)
                    if ts.date() == last_d:
                        price, t = float(ic.iloc[-1]), ts.isoformat()
            except Exception: pass
            prev = float(c.iloc[-2])
            q[s] = dict(p=round(price, 4), prev=round(prev, 4), chg=round((price / prev - 1) * 100, 3), d=last_d.isoformat(), t=t)
        except Exception:
            if s in old: q[s] = dict(old[s], stale=True)
    session = max((v["d"] for v in q.values() if not v.get("stale")), default=now.date().isoformat())
    state = market_state(now)
    if state == "open" and session != now.date().isoformat(): state = "closed"   # holiday
    out = dict(asof=now.isoformat(timespec="seconds"), session=session, market=state, source="Yahoo Finance", book=BOOK, q=q)
    tmp = OUT + ".tmp"; json.dump(out, open(tmp, "w"), separators=(",", ":")); os.replace(tmp, OUT)
    print(f"{len(q)}/{len(SYMS)} quotes, session {session}, market {state}")

if __name__ == "__main__": main()

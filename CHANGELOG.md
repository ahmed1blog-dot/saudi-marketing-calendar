# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [1.0.0] — 2026-11-02

### Added
- 19 Saudi marketing seasons in 5 categories, generated for the current year + 2 from `data/events.yaml`.
- Umm al-Qura Hijri conversion with `Intl` (no libraries), handling Hijri dates that fall twice in one Gregorian year.
- Outputs: `calendar-<year>.json`, `calendar-<year>.csv`, `ics/all.ics` and one ICS feed per category (RFC 5545, CRLF, 75-octet folding, prep-window alarms).
- Interactive site: next-season countdown, 12-month year view, upcoming list, category filters, event cards with 3 ideas, Google / Apple / Outlook subscription, JSON link copy, Arabic/English, dark mode.
- Yearly GitHub Action (1 January) that regenerates and commits the data.

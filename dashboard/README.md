# Zman Display Card

`zman-display-card.js` is the full-screen wall display card (clock, Hebrew date,
zmanim arc, Shabbos mode, holiday themes, weather and rooms). This file is a
backup of the version installed in Home Assistant as an inline dashboard
resource (**Settings → Dashboards → ⋮ → Resources**, type *JavaScript module*).

Use it in a dashboard with:

```yaml
type: custom:zman-display-card
```

## Banners

Temporary banners that switch themselves off after `until`:

```yaml
banners:
  - text: "Mazel Tov!!!"
    until: "2026-12-14"        # hidden from midnight at the start of this date
    from: "2026-12-10"         # optional: hidden before this date
    position: top              # top | middle (default) | bottom
    emoji: "🎉"                # optional, "" for none
    shabbos: true              # optional, false hides it in Shabbos mode
```

- `top` and `bottom` run edge to edge across the screen; `middle` sits under the
  holiday pills.
- Text containing Hebrew letters uses the Hebrew display font and reads right to left.

## Changelog

- **0.17.0** — Banners can sit at the top or bottom edge of the screen.
- **0.16.1** — Hebrew/Yiddish banner text uses the Hebrew font; stacked banners are slimmer.
- **0.16.0** — New `banners` option (auto-expiring, shown on weekdays and Shabbos).
- **0.15.0** — Richer Chanukah theme (glowing menorah, lettered dreidels, gelt,
  sufganiyot, oil jugs, gold accents, Erev Chanukah support). While a holiday is
  on, the "coming up" pill and the countdown to the next holiday are hidden.

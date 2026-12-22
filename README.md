# SaiqoGuide ⚔️

### PvP & PvE Rogue Build Updater for WoW Forever

SaiqoGuide is a lightweight Windows companion tool
designed for the SaiqoPvP addon.

It retrieves and validates Rogue talent builds from
online guides and updates your local addon data.

## ✨ Features

- PvP & PvE talent build updates
- Assassination, Combat and Subtlety support
- Online guide data retrieval
- Talent point validation
- PvP tier ratings and published DPS simulations
- One-click updates
- Protection against invalid guide data
- No additional Python, Node.js or Go installation

## 📥 Installation

1. Download the latest Windows ZIP from Releases.
2. Extract the ZIP into a separate folder.
3. Make sure SaiqoPvP 4.7.1 is installed.
4. Run `SaiqoGuide-Update.cmd`.
5. Select your addon folder if prompted.
6. Restart WoW or type `/reload`.

## 🔄 How It Works

SaiqoGuide retrieves publicly available Rogue builds,
checks their validity and updates the following files:

- `GuideData.lua` – PvP builds
- `PvEData.lua` – PvE builds

If a source is unavailable or invalid, the previous
valid data is preserved.

Run the updater whenever you want to refresh your builds.

## 🌐 Data Sources

### PvP
https://foreverbattlegrounds.com/classes/rogue/

### PvE
https://www.wofwforever.com/en/guides/wow-forever-rogue-level-60-talents/

## 💻 Requirements

- Windows
- Internet connection
- Windows Script Host
- WoW Forever
- SaiqoPvP 4.7.1

## 🛡️ Transparency

- No gameplay automation
- No automatic talent allocation
- No account credentials required
- No automatic combat actions
- Source code included

## ⚠️ Disclaimer

SaiqoGuide is an independent community project.

Build recommendations are based on external guides
and may change over time. SaiqoGuide does not perform
its own DPS simulations or guarantee optimal builds.

Not affiliated with Blizzard Entertainment.

---

Developed by Saiqo

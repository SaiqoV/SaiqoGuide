# SaiqoGuide 4.9.1

Windows companion for Saiqo PvP 4.9.1 on WoW Forever.

- Check all six PvP talent links against the level 60 Rogue talent tree, point totals and tracked abilities before installing them.
- Stage PvP data outside the addon folder. Reject duplicate builds, unexpected file contents and missing main builds.
- Recognize localized Wowhead Forever links and trailing slashes in the PvE guide.
- Accept either the SaiqoPvP folder or its parent AddOns folder. Show the detected addon version.
- Skip unchanged data and stop a replacement if the target has changed during the download.
- Keep PvP and PvE updates independent. The updater does not spend talent points or change combat recommendations.

## Setup

Extract the Windows ZIP into its own folder. Keep the files together and run `SaiqoGuide-Update.cmd`.
After a successful update, use `/reload` and open `/saiqo talente`.

## Verification

All nine sample builds passed the Saiqo PvP 4.9.1 Lua talent planner.
The launcher was tested with simulated Windows services and sample guide data.
The original 4.9.1 distribution reused the unsigned 4.7.1 helper. The GitHub build compiles the helper from source.
A live Windows run against the guide sites is still pending.

---
name: indore-map
description: Update Indore City Ride road geometry, building footprints, shop evidence and collision clearance. Use for geographic changes or map accuracy reviews.
---

# Indore map workflow

1. Read RAJWADA-DATA.md for the projection, base ordering and source coverage.
   Read RAJWADA.md for the street elevations already inspected.
2. Locate the feature in city.json or expansion.json. Convert longitude and latitude
   to local metres using x = (lon - 75.855) * 102700 and z = (22.718 - lat) * 111000.
3. Distinguish surveyed geometry, inferred dimensions and point-of-interest labels.
   Link public evidence for each named sign. Keep uncertain shops unnamed.
4. Edit the source generator for data changes. Apply expansion.remove before sorting.
   For custom geometry use frontages.js, rajwada.js or landmarks.js. Reserve building
   footprints before placing trees. Keep original assets separate from visual references.
5. Review nearby roads, map labels, water crossings, safe drops and actual tree clearance.
   Use the ride review skill for browser checks. Record the affected street, source,
   assumptions and reproducible camera position in the appropriate reference document.

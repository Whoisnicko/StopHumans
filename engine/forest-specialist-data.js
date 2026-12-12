/* VIS.1C approved art; B6.1 profiles, no gameplay definitions. */
(function(root){const data={
  "dirs": {
    "E": [
      0,
      true
    ],
    "SE": [
      3,
      true
    ],
    "S": [
      1,
      false
    ],
    "SW": [
      3,
      false
    ],
    "W": [
      0,
      false
    ],
    "NW": [
      4,
      false
    ],
    "N": [
      2,
      false
    ],
    "NE": [
      4,
      true
    ]
  },
  "manifest": {
    "root": {
      "id": "forest:root",
      "style": "scout",
      "stride": 35,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/root.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          100,
          110,
          120,
          130,
          90,
          70,
          50,
          90,
          120,
          130,
          140,
          150
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "purifier",
      "walkFrames": 6,
      "sourceSha": "b0b52786feab70fbdcef0a525b757b3590ddbbc3"
    },
    "falcon": {
      "id": "forest:falcon",
      "style": "ranged",
      "stride": 35,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/falcon.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          100,
          110,
          120,
          120,
          100,
          80,
          45,
          90,
          120,
          130,
          140,
          145
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "ranger",
      "walkFrames": 6,
      "sourceSha": "8bc984fc2d1351e58ae25de8da28d7321a513474"
    },
    "blight": {
      "id": "forest:blight",
      "style": "healer",
      "stride": 35,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/blight.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          100,
          110,
          120,
          130,
          90,
          70,
          50,
          90,
          120,
          130,
          140,
          150
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "purifier",
      "walkFrames": 6,
      "sourceSha": "1ae8e71b10cc82c901473c2c9409a44410c2b921"
    },
    "squad": {
      "id": "forest:squad",
      "style": "heavy",
      "stride": 34,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/squad.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          80,
          90,
          110,
          130,
          90,
          60,
          50,
          60,
          80,
          90,
          130,
          130
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "cab",
      "walkFrames": 12,
      "sourceSha": "0c534161518df5a44d1d226046774fe39257616d"
    },
    "captain": {
      "id": "forest:captain",
      "style": "scout",
      "stride": 40,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/captain.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          65,
          70,
          85,
          95,
          65,
          45,
          40,
          60,
          80,
          95,
          110,
          115
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "pathfinder",
      "walkFrames": 6,
      "sourceSha": "f7415ce360d7322634ad5e7e7fb3f05eb078f583"
    },
    "bramble": {
      "id": "forest:bramble",
      "style": "heavy",
      "stride": 34,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/bramble.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          80,
          90,
          110,
          130,
          90,
          60,
          50,
          60,
          80,
          90,
          130,
          130
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "cab",
      "walkFrames": 12,
      "sourceSha": "2f7b53d39a5fd86b6c4752acc38d2a9e8cf42b9b"
    },
    "purifier": {
      "id": "forest:purifier",
      "style": "ranged",
      "stride": 35,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/visual-lab/army-vis/pilot/purifier.png",
        "index": 0,
        "cells": 1
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          100,
          110,
          120,
          130,
          90,
          70,
          50,
          90,
          120,
          130,
          140,
          150
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "purifier",
      "walkFrames": 6,
      "sourceSha": "5059ff0843b9e76f45d4d13000e0f5d2db9271e5"
    },
    "pathfinder": {
      "id": "forest:pathfinder",
      "style": "scout",
      "stride": 40,
      "scale": 1,
      "sideOnly": true,
      "sourceArt": true,
      "regional": {
        "atlas": "assets/forest-enemies-v40.png",
        "index": 0,
        "cells": 3
      },
      "walk": {
        "cell": 96,
        "count": 12
      },
      "idle": {
        "cell": 96,
        "count": 6,
        "fps": 3
      },
      "attack": {
        "cell": 192,
        "count": 12,
        "durations": [
          65,
          70,
          85,
          95,
          65,
          45,
          40,
          60,
          80,
          95,
          110,
          115
        ],
        "contact": 6
      },
      "hit": {
        "cell": 192,
        "count": 6,
        "duration": 0.15
      },
      "recovery": {
        "cell": 192,
        "count": 6,
        "duration": 0.2
      },
      "death": {
        "cell": 192,
        "count": 10,
        "duration": 0.65
      },
      "kind": "pathfinder",
      "walkFrames": 6,
      "sourceSha": "c0e81dd0f2e3bbeb4a152f6435d0d226c2f1e91c"
    }
  },
  "armyTiers": {
    "common": {
      "walkFrames": 6,
      "strideVariation": 0.045,
      "recoil": 1.2
    },
    "elite": {
      "walkFrames": 12,
      "strideVariation": 0.025,
      "recoil": 1.6
    }
  },
  "eliteKinds": [
    "cab",
    "jin",
    "frostSentinel",
    "ashenVanguard",
    "sanctifiedTemplar",
    "holyInquisitor",
    "divineHierophant"
  ]
};if(typeof module!=='undefined')module.exports=data;else root.ForestSpecialistData=data;})(globalThis);

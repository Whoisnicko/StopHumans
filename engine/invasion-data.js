/* GAME.3F.1 — opt-in experimental regional invasion recipes. */
const INVASION_RECIPES=Object.freeze([
  [
    {
      "name": "Vanguard",
      "interval": 1.05,
      "gap": 3,
      "kinds": [
        "sol",
        "sol",
        "sol",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Ranged assault",
      "interval": 1.05,
      "gap": 3,
      "kinds": [
        "sol",
        "bal",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Final assault",
      "interval": 1.05,
      "gap": 0,
      "kinds": [
        "sol",
        "sol",
        "sol",
        "sol",
        "sol"
      ]
    }
  ],
  [
    {
      "name": "Vanguard",
      "interval": 1.1,
      "gap": 3.5,
      "kinds": [
        "sol",
        "sol",
        "cab",
        "sol",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Ranged assault",
      "interval": 1.1,
      "gap": 3.5,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "sol",
        "bal",
        "sol"
      ]
    },
    {
      "name": "Final assault",
      "interval": 1.1,
      "gap": 0,
      "kinds": [
        "sol",
        "sol",
        "cab",
        "sol",
        "bal",
        "sol",
        "sol"
      ]
    }
  ],
  [
    {
      "name": "Vanguard",
      "interval": 1.1,
      "gap": 3.5,
      "kinds": [
        "sol",
        "cab",
        "sol",
        "sol",
        "sol",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Ranged assault",
      "interval": 1.15,
      "gap": 4,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "bal",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Reinforcements",
      "interval": 1.05,
      "gap": 4,
      "kinds": [
        "jin",
        "sol",
        "cle",
        "sol",
        "cab",
        "jin",
        "sol"
      ]
    },
    {
      "name": "Final assault",
      "interval": 1.15,
      "gap": 0,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "cle",
        "bal",
        "sol"
      ]
    }
  ],
  [
    {
      "name": "Vanguard",
      "interval": 1.15,
      "gap": 4,
      "kinds": [
        "sol",
        "cab",
        "sol",
        "sol",
        "cab",
        "sol",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Ranged assault",
      "interval": 1.2,
      "gap": 4.5,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "bal",
        "sol",
        "bal",
        "sol"
      ]
    },
    {
      "name": "Reinforcements",
      "interval": 1.1,
      "gap": 4.5,
      "kinds": [
        "jin",
        "sol",
        "cle",
        "sol",
        "cab",
        "jin",
        "ant",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Final assault",
      "interval": 1.2,
      "gap": 0,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "cle",
        "jin",
        "ant",
        "bal",
        "sol",
        "cab",
        "sol"
      ]
    }
  ],
  [
    {
      "name": "Vanguard",
      "interval": 1.2,
      "gap": 4.5,
      "kinds": [
        "sol",
        "cab",
        "sol",
        "sol",
        "cab",
        "sol",
        "sol",
        "sol",
        "sol"
      ]
    },
    {
      "name": "Ranged assault",
      "interval": 1.2,
      "gap": 5,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "bal",
        "sol",
        "bal",
        "sol",
        "cab",
        "sol"
      ]
    },
    {
      "name": "Reinforcements",
      "interval": 1.15,
      "gap": 5,
      "kinds": [
        "jin",
        "sol",
        "cle",
        "sol",
        "cab",
        "jin",
        "ant",
        "sol",
        "cle",
        "sol"
      ]
    },
    {
      "name": "Commander assault",
      "interval": 1.25,
      "gap": 0,
      "kinds": [
        "sol",
        "cab",
        "bal",
        "sol",
        "com",
        "cle",
        "jin",
        "ant",
        "bal",
        "sol",
        "cab",
        "sol"
      ]
    }
  ]
].map(groups=>Object.freeze(groups.map(g=>Object.freeze({...g,kinds:Object.freeze(g.kinds)})))));

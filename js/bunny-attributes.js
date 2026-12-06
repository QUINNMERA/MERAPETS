
// Configuración de atributos del Bunny Maker.

export const colorAssets = {
  blanco: { files: ["colores/blanco.png"] },
  mononejo: { files: ["colores/mononejo.png"] },
  negro: { files: ["colores/negro.png"] },
  male: { files: ["colores/male/Capa 1.png",] },
  verde: { files: ["colores/male/Capa 2.png"] },
  jirai: { files: ["colores/jirai/Capa 3.png"] },
  rosao: { files: ["colores/jirai/Capa 4.png"] },
  caramelo: { files: ["colores/caramelo/Capa 5.png", "colores/caramelo/Capa 6.png"] },
  kanna: { files: ["colores/kanna/Capa 7.png", "colores/kanna/Capa 8.png"] }
};

export const personalityAssets = {
  forro: "personalidades/forro.png",
  flojo: "personalidades/flojo.png",
  serio: "personalidades/serio.png",
  sensible: "personalidades/sensible.png",
  diva: "personalidades/diva.png",
  silly: "personalidades/silly.png"
};

// Capa N.png = lineart.
// Archivo con nombre = color.
export const earAssets = {
  caidas: {
    blanco: { color: "orejas caidas/blanco/caídas.png", lineart: "orejas caidas/blanco/Capa 9.png" },
    mononejo: { color: "orejas caidas/mononejo/caídas.png", lineart: "orejas caidas/mononejo/Capa 10.png" },
    emo: { color: "orejas caidas/emo/caídas.png", lineart: "orejas caidas/emo/Capa 11.png" },
    verde: { color: "orejas caidas/male/caídas.png", lineart: "orejas caidas/male/Capa 12.png" },
    jirai: { color: "orejas caidas/jirai/caídas.png", lineart: "orejas caidas/jirai/Capa 13.png" },
    caramelo: { color: "orejas caidas/caramelo/caídas.png", lineart: "orejas caidas/caramelo/Capa 14.png" },
    kannanejo: { color: "orejas caidas/kannanejo/caídas.png", lineart: "orejas caidas/kannanejo/Capa 15.png" }
  },

  minilop: {
    negro: {
      "clásico": { color: "orejas minilop/negro/clásico/caídas.png", lineart: "orejas minilop/negro/clásico/Capa 16.png" },
      jirai: { color: "orejas minilop/negro/jirai/caídas.png", lineart: "orejas minilop/negro/jirai/Capa 17.png" }
    },
    verde: {
      "clásico": { color: null, lineart: "orejas minilop/verde/clásico/Capa 18.png" }
    },
    jirai: {
      "clásico": { color: "orejas minilop/jirai/clásico/caídas.png", lineart: "orejas minilop/jirai/clásico/Capa 19.png" },
      jirai: { color: "orejas minilop/jirai/jirai/caídas.png", lineart: "orejas minilop/jirai/jirai/Capa 20.png" }
    },
    caneluy: {
      machape: { color: "orejas minilop/caneluy/machape/caídas.png", lineart: "orejas minilop/caneluy/machape/Capa 21.png" },
      "clásico": { color: "orejas minilop/caneluy/clásico/caídas.png", lineart: "orejas minilop/caneluy/clásico/Capa 22.png" }
    },
    celeste: {
      "clásico": { color: "orejas minilop/celeste/caídas.png", lineart: "orejas minilop/celeste/Capa 23.png" }
    }
  },

  pequenas: {
    blanco: { color: "orejas pequeñas/blanco.png", lineart: "orejas pequeñas/pequeñas.png" },
    negro: { color: "orejas pequeñas/negro.png", lineart: "orejas pequeñas/pequeñas.png" },
    celeste: { color: "orejas pequeñas/celeste.png", lineart: "orejas pequeñas/pequeñas.png" },
    verde: { color: "orejas pequeñas/verde.png", lineart: "orejas pequeñas/pequeñas.png" },
    rosa: { color: "orejas pequeñas/rosa.png", lineart: "orejas pequeñas/pequeñas.png" },
    caramelo: { color: "orejas pequeñas/caramelo.png", lineart: "orejas pequeñas/pequeñas.png" }
  },

  normales: {
    rosao: { color: "orejas normales/rosao.png", lineart: "orejas normales/normales.png" },
    celeste: { color: "orejas normales/celeste.png", lineart: "orejas normales/normales.png" },
    negro: { color: "orejas normales/negro.png", lineart: "orejas normales/normales.png" },
    blanco: { color: "orejas normales/blanco.png", lineart: "orejas normales/normales.png" },
    caramelo: { color: "orejas normales/caramelo.png", lineart: "orejas normales/normales.png" },
    verde: { color: "orejas normales/verde.png", lineart: "orejas normales/normales.png" },
    malenejo: { color: "orejas normales/malenejo.png", lineart: "orejas normales/normales.png" }
  }
};

// Compatibilidad actual: color del cuerpo -> carpeta de orejas.
export const earColorCompatibility = {
  caidas: {
    blanco: "blanco",
    mononejo: "mononejo",
    negro: "emo",
    verde: "verde",
    jirai: "jirai",
    caramelo: "caramelo",
    kanna: "kannanejo"
  },
  minilop: {
    negro: "negro",
    jirai: "jirai"
  },
  pequenas: {
    blanco: "blanco",
    mononejo: "blanco",
    negro: "negro",
    verde: "verde",
    jirai: "jirai",
    caramelo: "caramelo",
    kanna: "kanna"
  },
  normales: {
    blanco: "blanco",
    mononejo: "blanco",
    negro: "negro",
    verde: "verde",
    jirai: "jirai",
    caramelo: "caramelo",
    kanna: "kanna"
  }
};

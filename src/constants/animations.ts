/**
 * Animation files served from `public/animations`. Rive files hold state
 * machines; artboard names are the ones stored inside the files. The hero
 * faces' placeholders are stills of the same animations (public/loader/, also
 * used by the first-load screen), so the title's faces are there from the start.
 */
export const RIVE = {
  elevatorDesktop: { src: '/animations/elevator-desktop.riv', artboard: 'Лифт 2' },
  elevatorMobile: { src: '/animations/elevator-mobile.riv', artboard: 'Лифт' },
  heroBear: { src: '/animations/hero-bear.riv', artboard: 'qubicus', placeholder: '/loader/bear.png' },
  heroFrog: { src: '/animations/hero-frog.riv', artboard: 'pepe', stateMachine: 'State Machine 2', placeholder: '/loader/frog.png' },
  // This face is drawn on a 199×162 surface stretched into its box.
  heroAlien: { src: '/animations/hero-alien.riv', artboard: 'Face 1.1', surfaceAspect: 199 / 162, placeholder: '/loader/alien.png' },
  dove1: { src: '/animations/dove-1.riv', artboard: 'Dove' },
  dove2: { src: '/animations/dove-2.riv', artboard: 'Dove 2' },
  dove3: { src: '/animations/dove-3.riv', artboard: 'Dove 3' },
} as const;

export const LOTTIE = {
  // Slowed down: at its own pace the orbiting logos spin too fast to read.
  yoga: { src: '/animations/yoga/animation.json', assetsPath: '/animations/yoga/images/', speed: 0.7 },
} as const;

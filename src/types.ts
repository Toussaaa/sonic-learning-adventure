import React from 'react';

/**
 * Sonic Learning Adventure - Shared TypeScript Types and Game Data
 */

export type GameView = 'home' | 'color-run' | 'word-workshop' | 'number-quest' | 'rewards';

export interface LevelProgress {
  level: number;
  stars: number;
  maxStars: number;
  score: number;
}

// 1. Color Run types
export interface ColorOption {
  id: string;
  name: string;
  colorClass: string;     // Tailwind border color (e.g., 'border-error')
  shadowColor: string;    // CSS style shadow color (e.g., '#93000a')
  bgColorClass: string;   // Tailwind bg tint
  textColor: string;      // Tailwind text color (e.g., 'text-error')
}

// 2. Word Workshop types
export interface WordPuzzle {
  word: string;           // E.g., "CAT"
  missingIndex: number;   // E.g., 2 (for 'T')
  pictureUrl: string;     // E.g., Cat image URL
  tiles: string[];        // E.g., ['C', 'A', 'T', 'B', 'S']
  hint: string;
}

// 3. Number Quest types
export interface EmeraldLocation {
  id: number;
  color: string;
  style: React.CSSProperties;
  imgUrl: string;
}

// Global Game Puzzles and levels
export const COLOR_RUN_OPTIONS: ColorOption[] = [
  { id: 'red', name: 'RED', colorClass: 'border-error', shadowColor: '#93000a', bgColorClass: 'bg-error/10', textColor: 'text-error' },
  { id: 'blue', name: 'BLUE', colorClass: 'border-primary', shadowColor: '#001a41', bgColorClass: 'bg-primary/10', textColor: 'text-primary' },
  { id: 'yellow', name: 'YELLOW', colorClass: 'border-secondary', shadowColor: '#6e5700', bgColorClass: 'bg-secondary/10', textColor: 'text-secondary' },
  { id: 'green', name: 'GREEN', colorClass: 'border-tertiary', shadowColor: '#3f0015', bgColorClass: 'bg-tertiary/10', textColor: 'text-tertiary' },
];

export const WORD_WORKSHOP_PUZZLES: WordPuzzle[] = [
  {
    word: 'CAT',
    missingIndex: 2,
    pictureUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDszXfESEDEW4xbAT99zz7VAyzOX5vB_woc9RLqHpTAGMG6e87F_OjkArLkfBH427GkAywTQFZCwFfagwcBBC26Mk-yDSQapJ4An25QiZNZ9ISXhLJLE7xP4cASCbLhHeGielqlx7jI4vc-brXJmztFrjLyop0dqmWJfYGVGjAZOl_DEBXJbbCXN-hvYhT2kg29c0KdwC6Q5kvkLa-yl4RG1ON95BF8xQ7M4renMAmZQv5fOASkLVY_HJtiv98OaDTvttPdHICTEGo',
    tiles: ['C', 'A', 'T', 'B', 'S'],
    hint: 'A fluffy friend that goes meow!'
  },
  {
    word: 'FOX',
    missingIndex: 2,
    pictureUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdjAWpGF8hTVY3Flb5dgUjRMNTocv1u_almuNSVeHOeSPnmhB5cs1aqxgjCoFUGmXmgH40pipFl7nJrby3a-LCDUItv_UGP8U9Y3-r777SkuGIhK2fUUsSsN73qRpTm0-0B8z44tkVErjOPNs_-rURvWYc0XzFvTmYKF9iodeP2UpFRT08JwaGVkswj2Eqy8yO08sGlW0H3Lb7dgeS_IRcoHEBJCsg4k7WW7eZg-bJadfqZRZjfBkBNGbrNMCIznQWLT4z-OAKpuQ',
    tiles: ['F', 'O', 'X', 'Y', 'Z'],
    hint: 'Like Tails! A clever orange animal.'
  },
  {
    word: 'SUN',
    missingIndex: 0,
    pictureUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAudwO64ubJQz5E7_uyfYJsfMfwJ4ghNJ7NYgV1SckbGwBH7zMIytU7s7nBf0r2JsWDFMZxnDj6UdKObwcFnclu-o2fbM_jg5I_XaGITaOAaB54kjNP_0jW1BF86J2yOYpTKspTKaVuaPhCWZHCnWoR1pEYAIwnXludzRRlQ66daR_o7myMH-ma7nyZcGYVFvtuvJpR4WOxTWzr0W8Mrayq6tUL_ZdunbDEGACLEpKJd4_uhPDeg7DQRX8_c7jnm4I8_UlLjcUWWqA',
    tiles: ['S', 'M', 'N', 'P', 'R'],
    hint: 'Bright yellow star shining in the sky!'
  }
];

export const EMERALDS_DATA: EmeraldLocation[] = [
  {
    id: 1,
    color: 'green',
    style: { top: '22%', left: '12%' },
    imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJ6aI7CqyQsmoiGSJEo05Yhmkq0EMXiGbg_9fN5jY1BLRkdW5R8vPnjQxeettqQZKhJ1Qw6AROBYi4hsRmDTGroppCGIl5EWyMRO4nDHqOzufQ31eEFwgnzeEF_DuWRc7VFiRQH5RmjjSTP00q1l98Gdo0E6nvnam_EhPi2riCKfojUGKnc2CwwPD5peHpT2NfhEEnTKX5QwMDWuTdNndOsz32jekubg_-_-RpRABICjuAk9AtgakOeBcHdNCKLWy7Md9GvU7kjRE'
  },
  {
    id: 2,
    color: 'red',
    style: { bottom: '18%', left: '26%' },
    imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOmTy61rcgZo_EWUkuFrFRlpGGhfSouO1XrUQ6FLV_8zE2Ex0E-xz0wZZcAwXi-47u5-ebEcNGsxcF91WxVob3_b7Tf9lxHHYmlk8aZaKrPslZmrnFdalT1vFXL1kajJpjZGuIR4OzM7y-SoNYu867vS2amU0ocHNKsrJ-CX5JZFdQenl61nOyNtmW5MpETdquoM3LupuVCSN68fxvVhDDcmwe6Nwq1gc6LY2EavXZm-3gcUWA5yhi7SbxChZTPaF6AfambeSDpZY'
  },
  {
    id: 3,
    color: 'blue',
    style: { top: '16%', right: '32%' },
    imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABGuXzbgU25CsVEaN9hlrabbJ9vDhbMvzr9EyG0OcHpganjjjx7p3Rny0i5MZ5REbX_EBF3gxmHNBuQ9zaP9xYhUQTwp4-GEt8ythn6Wsod9eAeUSpSM6z8D7cw3njjsYZgbKp8MifDWgzZFS2q87rK9Sq-J-eBJ5O2lMmZ2meo5zF6oNw9WxZKMU1ScveOHCMD2amlrzcqv5VJpexUGQ_P0agRT-aBIQ-byrmRLwCqZlycVjk7AJ0bD1aKJusRZL4LOYq5FAxH3Y'
  },
  {
    id: 4,
    color: 'yellow',
    style: { bottom: '26%', right: '14%' },
    imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWxvOpBPFPdJxMpVf_JK7q9kpD79JDLtE6FfNxNMGtLZT-rj1Zr0qFRvoCSTqyjqNVVJyaSWk_PQv2usm6cDEUOdjs3eevPyGVFPA4HZs2tiJPgP_KrdIrMcFU5WAc3vIi_kPBkt3DKj2u3APyWtxJara0x8s2dH9BDZDYG6HCR-DsqOX5kgfIELRduM1YZyjCvUwa3nnzg0nKAryfkRZk2GVhm90ZyQOQUK_gQZtBvExO8y1zeZ86lxEFvLbSnGhZfBMB_GB3r9c'
  },
  {
    id: 5,
    color: 'purple',
    style: { top: '48%', left: '50%', transform: 'translate(-50%, -50%)' },
    imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCW6qKrlV2FCQMcEXOuXpH0X6RmIs_ESL3nJHtbluUuqlAFOomHH9ylyBaI7EdqfQeln8OmEDWdBe-VaYwINbdLRo2UIp4-XkdW6R9AeFRcj_46snn_-idyJ96_guwBm9amOBrgaP0HFcBI1VsroHT2RzzJMC-mfhEITMQ-MLRaqlYVxj4Yijhhkq1ZQs_DewOOaVAsznbzZPfnu9wUCJjyTZxUV1P07tIyKIm4H3tZHsHtS99Yjy1kOzY5IB-GSBch_uym2TSEpWo'
  }
];

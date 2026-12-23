// 옷 종류별 윤곽선 가이드 (viewBox 0 0 300 400 = 촬영 프레임 3:4 비율)
window.GUIDES = {
  '반팔': { label: 'T-shirt', group: 'Tops',
    hint: 'Line up the shoulders at the top and spread the sleeves out.',
    paths: ['M110 60 L80 70 L40 100 L62 150 L85 136 L85 340 L215 340 L215 136 L238 150 L260 100 L220 70 L190 60 Q150 92 110 60 Z']
  },
  '긴팔': { label: 'Long sleeve', group: 'Tops',
    hint: 'Lay the sleeves diagonally down beside the body.',
    paths: ['M110 60 L80 70 L52 110 L28 300 L56 306 L85 165 L85 340 L215 340 L215 165 L244 306 L272 300 L248 110 L220 70 L190 60 Q150 92 110 60 Z']
  },
  '아우터': { label: 'Outerwear', group: 'Outerwear',
    hint: 'Close the zipper or buttons and spread the sleeves diagonally.',
    paths: [
      'M108 55 L78 66 L50 108 L26 305 L56 311 L84 165 L84 345 L216 345 L216 165 L244 311 L274 305 L250 108 L222 66 L192 55 L150 100 Z',
      'M150 100 L150 345'
    ]
  },
  '반바지': { label: 'Shorts', group: 'Bottoms',
    hint: 'Match the waistband to the top line and open the legs slightly.',
    paths: ['M80 110 L220 110 L236 275 L162 285 L150 190 L138 285 L64 275 Z']
  },
  '긴바지': { label: 'Pants', group: 'Bottoms',
    hint: 'Waistband at the top, hems at the bottom — lay them straight.',
    paths: ['M92 45 L208 45 L226 360 L166 366 L150 150 L134 366 L74 360 Z']
  }
};

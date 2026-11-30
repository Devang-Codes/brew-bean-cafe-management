// Flat vector artwork so the project runs fully offline with no image downloads.
// Menu items pick one of these by key; admins can also paste an image link instead.

const C = {
  paper: '#FFFDF8', brown: '#6B3F26', dark: '#3A2217', coffee: '#8A5632', milk: '#F4E4CC', caramel: '#C98B4E',
  green: '#6E8F5A', red: '#C4553B', yellow: '#E7B84B', orange: '#E8913A', pink: '#E8A3A3', berry: '#5C4B8A',
  bread: '#D9A25B', crust: '#B87A35', cheese: '#F0C24B', glass: '#EAF2F2'
};

const Steam = () => (
  <g fill="none" stroke={C.brown} strokeOpacity=".35" strokeWidth="4" strokeLinecap="round">
    <path d="M84 56c-8-8 8-14 0-24" /><path d="M104 56c-8-8 8-14 0-24" /><path d="M124 56c-8-8 8-14 0-24" />
  </g>
);

const Cup = ({ liquid, foam, children, scale = 1 }) => (
  <g transform={`translate(${100 - 100 * scale} ${40 - 40 * scale + 20}) scale(${scale})`}>
    <Steam />
    <ellipse cx="100" cy="158" rx="66" ry="10" fill={C.paper} />
    <path d="M56 84h88v26c0 24-18 42-44 42s-44-18-44-42z" fill={C.paper} />
    <path d="M144 94h10a14 14 0 0 1 0 28h-14" fill="none" stroke={C.paper} strokeWidth="9" />
    <ellipse cx="100" cy="84" rx="44" ry="9" fill={liquid} />
    {foam && <ellipse cx="100" cy="84" rx="37" ry="6.5" fill={foam} />}
    {children}
  </g>
);

const Glass = ({ liquid, children, top }) => (
  <g>
    <path d="M60 56h80l-10 96c-.8 6-5 10-11 10H81c-6 0-10.2-4-11-10z" fill={C.glass} />
    <path d="M64 80h72l-6 72c-.6 5-4.5 8-9 8H79c-4.5 0-8.4-3-9-8z" fill={liquid} />
    {top}
    {children}
  </g>
);

const Ice = () => (
  <g fill="#fff" fillOpacity=".55">
    <rect x="76" y="86" width="22" height="22" rx="4" transform="rotate(-10 87 97)" />
    <rect x="102" y="100" width="22" height="22" rx="4" transform="rotate(8 113 111)" />
    <rect x="80" y="122" width="22" height="22" rx="4" transform="rotate(6 91 133)" />
  </g>
);
const Straw = ({ color = C.red }) => <rect x="108" y="26" width="8" height="100" rx="3" fill={color} transform="rotate(10 112 76)" />;

const Plate = () => <ellipse cx="100" cy="150" rx="78" ry="14" fill={C.paper} />;

export const MENU_ART = {
  espresso: { label: 'Espresso', bg: '#E8D5BC', draw: () => <Cup liquid="#3A2217" foam="#B9803F" scale={0.82} /> },
  cappuccino: {
    label: 'Cappuccino', bg: '#E8D5BC',
    draw: () => (
      <Cup liquid="#8A5632" foam={C.milk}>
        <path d="M100 79c-7-9-20-2-13 7l13 11 13-11c7-9-6-16-13-7z" fill="#B98B5E" />
      </Cup>
    )
  },
  latte: {
    label: 'Latte', bg: '#EBDCC6',
    draw: () => (
      <Cup liquid="#C79A6B" foam="#F7EAD6">
        <g fill="#C79A6B"><ellipse cx="100" cy="80" rx="8" ry="3" /><ellipse cx="100" cy="85" rx="14" ry="3" /><ellipse cx="100" cy="90" rx="9" ry="2.5" /></g>
      </Cup>
    )
  },
  mocha: {
    label: 'Mocha or hot chocolate', bg: '#EAD6C8',
    draw: () => (
      <Cup liquid="#5A3322">
        <circle cx="86" cy="76" r="14" fill="#fff" /><circle cx="108" cy="72" r="16" fill="#fff" /><circle cx="122" cy="80" r="11" fill="#fff" />
        <path d="M80 70c10 6 18-6 30 2s16-2 22 4" fill="none" stroke="#5A3322" strokeWidth="3" strokeLinecap="round" />
      </Cup>
    )
  },
  coldcoffee: {
    label: 'Cold coffee', bg: '#DCE7E4',
    draw: () => (
      <Glass liquid="#7A4A2B" top={<path d="M64 80h72l-2 22c-14 8-28-6-42 0s-22 4-28-2z" fill="#E9D3B4" />}>
        <Ice /><Straw color="#3A2217" />
      </Glass>
    )
  },
  tea: {
    label: 'Tea or chai', bg: '#EFDCC2',
    draw: () => <Cup liquid="#B9772E" foam="#D9A25B" />
  },
  icedtea: {
    label: 'Iced tea', bg: '#E0E8D8',
    draw: () => (
      <Glass liquid="#C9822F">
        <Ice />
        <circle cx="132" cy="58" r="17" fill={C.yellow} /><circle cx="132" cy="58" r="12" fill="#F6E08A" />
        <path d="M74 52c6-12 18-12 22-4-8 2-14 6-22 4z" fill={C.green} />
        <Straw color={C.green} />
      </Glass>
    )
  },
  juice: {
    label: 'Fresh juice', bg: '#F6E2C4',
    draw: () => (
      <Glass liquid="#F29B38">
        <circle cx="134" cy="60" r="18" fill={C.orange} /><circle cx="134" cy="60" r="13" fill="#F9C26A" />
        <path d="M134 47v26M121 60h26M125 51l18 18M143 51l-18 18" stroke={C.orange} strokeWidth="2" />
        <Straw color={C.red} />
      </Glass>
    )
  },
  smoothie: {
    label: 'Smoothie', bg: '#F5E6BE',
    draw: () => (
      <Glass liquid="#F2B33D" top={<path d="M64 80h72l-1 10c-12 6-24-4-36 0s-26 2-35-2z" fill="#F7CF73" />}>
        <Straw color={C.berry} />
        <circle cx="86" cy="116" r="4" fill="#fff" fillOpacity=".5" /><circle cx="112" cy="132" r="5" fill="#fff" fillOpacity=".5" />
      </Glass>
    )
  },
  shake: {
    label: 'Milkshake', bg: '#F4DADA',
    draw: () => (
      <Glass liquid="#F2B3B8" top={<g><circle cx="84" cy="74" r="14" fill="#fff" /><circle cx="104" cy="68" r="17" fill="#fff" /><circle cx="124" cy="74" r="13" fill="#fff" /><circle cx="104" cy="50" r="7" fill={C.red} /></g>}>
        <Straw color={C.berry} />
      </Glass>
    )
  },
  croissant: {
    label: 'Croissant', bg: '#F1DFC2',
    draw: () => (
      <g>
        <Plate />
        <g fill={C.bread} stroke={C.crust} strokeWidth="3">
          <ellipse cx="46" cy="128" rx="16" ry="11" transform="rotate(-55 46 128)" />
          <ellipse cx="68" cy="106" rx="22" ry="15" transform="rotate(-30 68 106)" />
          <ellipse cx="100" cy="98" rx="26" ry="19" />
          <ellipse cx="132" cy="106" rx="22" ry="15" transform="rotate(30 132 106)" />
          <ellipse cx="154" cy="128" rx="16" ry="11" transform="rotate(55 154 128)" />
        </g>
        <path d="M84 84c-4 10-4 22 0 30M100 80v36M116 84c4 10 4 22 0 30" fill="none" stroke={C.crust} strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  },
  brownie: {
    label: 'Brownie', bg: '#EAD6C8',
    draw: () => (
      <g>
        <Plate />
        <rect x="50" y="104" width="100" height="42" rx="6" fill="#4A2A1C" />
        <rect x="50" y="104" width="100" height="12" rx="6" fill="#6A3E28" />
        <circle cx="100" cy="86" r="22" fill={C.milk} /><circle cx="94" cy="80" r="6" fill="#fff" fillOpacity=".6" />
        <path d="M60 128c12 6 22-6 34 0s24-4 36 2" fill="none" stroke="#2B1A10" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  },
  cheesecake: {
    label: 'Cheesecake', bg: '#E9E0F0',
    draw: () => (
      <g>
        <Plate />
        <rect x="46" y="128" width="108" height="16" rx="4" fill={C.crust} />
        <rect x="46" y="94" width="108" height="36" rx="4" fill="#F6E3B8" />
        <path d="M46 94h108v10c-14 8-24-2-38 4s-26 0-38-4-20 2-32-2z" fill={C.berry} />
        <g fill="#3E3470"><circle cx="70" cy="88" r="7" /><circle cx="92" cy="84" r="7" /><circle cx="116" cy="86" r="7" /><circle cx="136" cy="88" r="7" /></g>
      </g>
    )
  },
  cake: {
    label: 'Cake slice', bg: '#F0DCDC',
    draw: () => (
      <g>
        <Plate />
        <rect x="52" y="126" width="96" height="18" rx="3" fill="#B83A3A" />
        <rect x="52" y="116" width="96" height="10" fill={C.paper} />
        <rect x="52" y="100" width="96" height="16" fill="#B83A3A" />
        <rect x="52" y="90" width="96" height="10" fill={C.paper} />
        <path d="M52 90c8-12 24-14 48-14s40 2 48 14z" fill="#F4E4CC" />
        <circle cx="100" cy="72" r="8" fill={C.red} />
      </g>
    )
  },
  donut: {
    label: 'Donut', bg: '#EAE0C8',
    draw: () => (
      <g>
        <circle cx="100" cy="100" r="58" fill={C.bread} />
        <circle cx="100" cy="98" r="52" fill={C.pink} />
        <circle cx="100" cy="98" r="17" fill="#EAE0C8" />
        <g fill={C.paper}>
          <rect x="62" y="76" width="10" height="4" rx="2" transform="rotate(30 67 78)" /><rect x="120" y="68" width="10" height="4" rx="2" transform="rotate(-20 125 70)" />
          <rect x="136" y="104" width="10" height="4" rx="2" transform="rotate(60 141 106)" /><rect x="68" y="120" width="10" height="4" rx="2" transform="rotate(-40 73 122)" />
          <rect x="96" y="132" width="10" height="4" rx="2" /><rect x="94" y="54" width="10" height="4" rx="2" transform="rotate(80 99 56)" />
        </g>
      </g>
    )
  },
  burger: {
    label: 'Burger', bg: '#F2DEC0',
    draw: () => (
      <g>
        <path d="M50 96a50 42 0 0 1 100 0z" fill={C.bread} />
        <g fill="#F6E7C8"><ellipse cx="78" cy="78" rx="5" ry="2.5" /><ellipse cx="100" cy="70" rx="5" ry="2.5" /><ellipse cx="122" cy="78" rx="5" ry="2.5" /><ellipse cx="108" cy="86" rx="5" ry="2.5" /></g>
        <path d="M46 98c10 8 18-4 28 2s18-4 28 2 18-4 28 2 16-2 24-2v8H46z" fill={C.green} />
        <path d="M52 108h96l-8 14-10-6-12 8-12-8-12 8-12-8-12 8-10-6z" fill={C.cheese} />
        <rect x="50" y="112" width="100" height="16" rx="8" fill="#5A3322" />
        <rect x="56" y="128" width="88" height="8" rx="3" fill={C.red} />
        <path d="M52 138h96v6a12 12 0 0 1-12 12H64a12 12 0 0 1-12-12z" fill={C.bread} />
      </g>
    )
  },
  fries: {
    label: 'Fries', bg: '#F5E3B8',
    draw: () => (
      <g>
        <g fill={C.yellow}>
          <rect x="68" y="58" width="10" height="70" rx="3" transform="rotate(-12 73 93)" /><rect x="82" y="46" width="10" height="80" rx="3" transform="rotate(-6 87 86)" />
          <rect x="96" y="40" width="10" height="86" rx="3" /><rect x="110" y="48" width="10" height="78" rx="3" transform="rotate(6 115 87)" />
          <rect x="124" y="56" width="10" height="72" rx="3" transform="rotate(13 129 92)" />
        </g>
        <path d="M64 108h72l-8 58H72z" fill={C.red} />
        <rect x="64" y="108" width="72" height="12" rx="3" fill="#A93F2A" />
        <circle cx="100" cy="140" r="9" fill={C.paper} />
      </g>
    )
  },
  sandwich: {
    label: 'Sandwich', bg: '#EFE0C0',
    draw: () => (
      <g>
        <Plate />
        <rect x="48" y="124" width="104" height="20" rx="8" fill="#E9C58A" />
        <path d="M46 124c10 8 16-4 26 2s16-4 26 2 16-4 26 2 16-2 30 0v-8H46z" fill={C.green} />
        <g fill={C.orange}><rect x="58" y="106" width="22" height="14" rx="4" /><rect x="86" y="104" width="22" height="16" rx="4" /><rect x="114" y="106" width="22" height="14" rx="4" /></g>
        <rect x="48" y="80" width="104" height="26" rx="10" fill="#E9C58A" />
        <path d="M62 88h76M62 98h76" stroke="#B87A35" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  },
  pizza: {
    label: 'Pizza', bg: '#F2DEC0',
    draw: () => (
      <g>
        <circle cx="100" cy="100" r="68" fill={C.crust} />
        <circle cx="100" cy="100" r="60" fill={C.red} />
        <circle cx="100" cy="100" r="55" fill={C.cheese} />
        <g fill={C.red}><circle cx="78" cy="80" r="9" /><circle cx="118" cy="76" r="9" /><circle cx="130" cy="112" r="9" /><circle cx="90" cy="122" r="9" /><circle cx="70" cy="106" r="7" /></g>
        <g fill={C.green}><ellipse cx="102" cy="98" rx="8" ry="4" transform="rotate(30 102 98)" /><ellipse cx="116" cy="130" rx="7" ry="3.5" transform="rotate(-30 116 130)" /><ellipse cx="82" cy="98" rx="7" ry="3.5" transform="rotate(-20 82 98)" /></g>
        <path d="M100 40v120M40 100h120M57 57l86 86M143 57l-86 86" stroke={C.crust} strokeWidth="2" strokeOpacity=".6" />
      </g>
    )
  },
  pasta: {
    label: 'Pasta', bg: '#F3E6CA',
    draw: () => (
      <g>
        <ellipse cx="100" cy="112" rx="64" ry="14" fill="#F1D9A0" />
        <path d="M36 112h128c0 32-28 52-64 52s-64-20-64-52z" fill={C.paper} />
        <ellipse cx="100" cy="110" rx="56" ry="22" fill="#F7E7BC" />
        <path d="M60 106c14-12 28 6 42-4s26 6 40-4M66 116c14-8 26 6 40-2s22 4 32-2" fill="none" stroke="#E0BE70" strokeWidth="5" strokeLinecap="round" />
        <g fill="#8A6A4F"><ellipse cx="84" cy="100" rx="9" ry="5" /><ellipse cx="116" cy="106" rx="9" ry="5" /></g>
        <g fill={C.green}><circle cx="100" cy="98" r="3" /><circle cx="128" cy="98" r="3" /><circle cx="74" cy="112" r="3" /></g>
      </g>
    )
  },
  breakfast: {
    label: 'Breakfast plate', bg: '#F1E3C6',
    draw: () => (
      <g>
        <circle cx="100" cy="100" r="76" fill={C.paper} />
        <circle cx="100" cy="100" r="62" fill="none" stroke="#E6DAC6" strokeWidth="3" />
        <path d="M54 82c0-18 22-22 38-14s24 22 8 34-46 4-46-20z" fill="#fff" stroke="#E6DAC6" strokeWidth="2" />
        <circle cx="76" cy="84" r="13" fill={C.yellow} />
        <rect x="108" y="58" width="40" height="40" rx="6" fill="#E9C58A" transform="rotate(12 128 78)" />
        <rect x="112" y="102" width="38" height="38" rx="6" fill="#DDB070" transform="rotate(-8 131 121)" />
        <g fill={C.red}><circle cx="62" cy="124" r="11" /><circle cx="86" cy="136" r="9" /></g>
        <g fill="#8A6A4F"><ellipse cx="98" cy="122" rx="9" ry="6" /></g>
      </g>
    )
  },
  bowl: {
    label: 'Bowl', bg: '#E4E8D2',
    draw: () => (
      <g>
        <path d="M34 92h132c0 40-30 68-66 68s-66-28-66-68z" fill={C.paper} />
        <path d="M40 92c10-22 30-30 60-30s50 8 60 30z" fill="#F7EFD8" />
        <path d="M100 62c18 0 40 8 52 30h-52z" fill="#8A5632" />
        <g fill={C.yellow}><circle cx="62" cy="84" r="5" /><circle cx="76" cy="74" r="5" /><circle cx="86" cy="86" r="5" /></g>
        <path d="M60 94c10-10 20-8 26 0" fill="none" stroke={C.green} strokeWidth="7" strokeLinecap="round" />
        <path d="M110 96c10-8 22-6 30 0" fill="none" stroke={C.paper} strokeWidth="6" strokeLinecap="round" />
      </g>
    )
  },
  toast: {
    label: 'Toast', bg: '#EFE2C8',
    draw: () => (
      <g>
        <Plate />
        <path d="M50 134V86c0-16 8-20 20-20 8-10 52-10 60 0 12 0 20 4 20 20v48z" fill="#B87A35" />
        <path d="M58 128V90c0-10 6-12 14-12 8-8 48-8 56 0 8 0 14 2 14 12v38z" fill="#E9C58A" />
        <g fill="#8A6A4F"><ellipse cx="78" cy="102" rx="12" ry="7" /><ellipse cx="104" cy="94" rx="12" ry="7" /><ellipse cx="128" cy="108" rx="12" ry="7" /><ellipse cx="96" cy="116" rx="11" ry="6" /></g>
        <g fill={C.green}><circle cx="90" cy="86" r="3" /><circle cx="118" cy="100" r="3" /><circle cx="70" cy="118" r="3" /></g>
      </g>
    )
  },
  nachos: {
    label: 'Nachos', bg: '#F3E1B8',
    draw: () => (
      <g>
        <Plate />
        <g fill="#E3B04B" stroke="#C48A2A" strokeWidth="2">
          <polygon points="52,132 80,84 100,132" /><polygon points="86,134 118,72 140,134" /><polygon points="112,134 150,100 160,136" /><polygon points="66,138 100,104 126,138" />
        </g>
        <path d="M60 116c14 8 22-6 36 0s24-6 40 2" fill="none" stroke={C.cheese} strokeWidth="9" strokeLinecap="round" />
        <g fill={C.green}><circle cx="82" cy="108" r="6" /><circle cx="118" cy="104" r="6" /></g>
        <g fill={C.red}><circle cx="100" cy="94" r="5" /><circle cx="136" cy="118" r="5" /><circle cx="68" cy="124" r="5" /></g>
      </g>
    )
  }
};

export const ART_KEYS = Object.keys(MENU_ART);

const MENU_PHOTOS = {
  espresso: 'photo-1510591509098-f4fdc6d0ff04', cappuccino: 'photo-1509042239860-f550ce710b93',
  latte: 'photo-1461023058943-07fcbe16d735', mocha: 'photo-1570968915860-54d5c301fa9f',
  coldcoffee: 'photo-1461023058943-07fcbe16d735', tea: 'photo-1544787219-7f47ccb76574',
  icedtea: 'photo-1556679343-c7306c1976bc', juice: 'photo-1600271886742-f049cd451bba',
  croissant: 'photo-1555507036-ab1f4038808a', pastry: 'photo-1509440159596-0249088772ff',
  cake: 'photo-1578985545062-69928b1d9587', sandwich: 'photo-1528735602780-2552fd46c7af',
  pizza: 'photo-1513104890138-7c749659a591', pasta: 'photo-1473093295043-cdd812d0e601'
};

export function MenuArt({ kind, imageUrl, alt }) {
  if (imageUrl) return <img src={imageUrl} alt={alt || ''} loading="lazy" />;
  const photo = MENU_PHOTOS[kind];
  if (photo) return <img src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=82`} alt={alt || MENU_ART[kind]?.label || 'Cafe menu item'} loading="lazy" />;
  const art = MENU_ART[kind] || MENU_ART.espresso;
  return <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=82" alt={alt || art.label} loading="lazy" />;
}

/* Gallery scenes */

const Beans = ({ items }) => (
  <g fill="#4A2A18">{items.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="9" ry="6" transform={`rotate(${r} ${x} ${y})`} />)}</g>
);

export const SCENES = [
  {
    id: 'bar', title: 'The espresso bar', caption: 'The espresso bar, ready for the first order of the morning.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#E8D5BC" />
        <rect y="318" width="600" height="82" fill="#B98A5B" />
        <g stroke="#3A2217" strokeWidth="3"><path d="M150 0v62M300 0v52M450 0v62" /></g>
        <g fill="#E7B84B"><path d="M122 80a28 28 0 0 1 56 0z" /><path d="M272 70a28 28 0 0 1 56 0z" /><path d="M422 80a28 28 0 0 1 56 0z" /></g>
        <rect x="60" y="116" width="480" height="8" rx="3" fill="#6B3F26" />
        <g fill="#C98B4E"><rect x="84" y="82" width="26" height="34" rx="5" /><rect x="120" y="92" width="22" height="24" rx="5" /><rect x="458" y="84" width="28" height="32" rx="5" /><rect x="494" y="94" width="22" height="22" rx="5" /></g>
        <rect x="40" y="236" width="520" height="104" fill="#6B3F26" />
        <rect x="32" y="224" width="536" height="16" rx="6" fill="#8A5632" />
        <rect x="222" y="148" width="156" height="78" rx="10" fill="#3A2217" />
        <rect x="236" y="164" width="128" height="10" rx="4" fill="#B9B9B9" />
        <g fill="#B9B9B9"><rect x="250" y="190" width="22" height="34" rx="4" /><rect x="289" y="190" width="22" height="34" rx="4" /><rect x="328" y="190" width="22" height="34" rx="4" /></g>
        <g fill="#FFFDF8"><rect x="90" y="204" width="26" height="22" rx="5" /><rect x="130" y="204" width="26" height="22" rx="5" /><rect x="440" y="204" width="26" height="22" rx="5" /></g>
        <g fill="#3A2217"><circle cx="500" cy="190" r="22" /></g><rect x="486" y="212" width="28" height="12" fill="#3A2217" />
      </g>
    )
  },
  {
    id: 'latte', title: 'Latte art', caption: 'Every cup is poured by hand, never from a template.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#D8C3A5" />
        <g fill="#C9B08C"><rect y="70" width="600" height="6" /><rect y="190" width="600" height="6" /><rect y="310" width="600" height="6" /></g>
        <circle cx="300" cy="200" r="150" fill="#FFFDF8" />
        <circle cx="300" cy="200" r="104" fill="#EFE5D2" />
        <circle cx="300" cy="200" r="92" fill="#FFFDF8" />
        <circle cx="300" cy="200" r="76" fill="#8A5632" />
        <path d="M300 172c-18-24-52-6-34 16l34 32 34-32c18-22-16-40-34-16z" fill="#F4E4CC" />
        <path d="M300 214v-30" stroke="#8A5632" strokeWidth="4" strokeLinecap="round" />
        <rect x="438" y="188" width="96" height="10" rx="5" fill="#B9B9B9" transform="rotate(-18 486 193)" />
        <Beans items={[[96, 90, 20], [120, 316, -30], [520, 120, 50], [500, 330, 10]]} />
      </g>
    )
  },
  {
    id: 'pastry', title: 'Morning bakes', caption: 'Croissants, donuts and cake slices come out of the oven before we open.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#EBDCCB" />
        <rect x="70" y="50" width="460" height="290" rx="16" fill="#F6F0E6" stroke="#B9B9B9" strokeWidth="6" />
        <g fill="#D8C9B2"><rect x="76" y="140" width="448" height="8" /><rect x="76" y="238" width="448" height="8" /></g>
        <g fill="#D9A25B" stroke="#B87A35" strokeWidth="3"><ellipse cx="140" cy="122" rx="34" ry="18" /><ellipse cx="240" cy="122" rx="34" ry="18" /><ellipse cx="340" cy="122" rx="34" ry="18" /></g>
        <g><circle cx="420" cy="118" r="26" fill="#E8A3A3" /><circle cx="420" cy="118" r="8" fill="#F6F0E6" /><circle cx="486" cy="118" r="22" fill="#C98B4E" /><circle cx="486" cy="118" r="7" fill="#F6F0E6" /></g>
        <g><polygon points="104,230 176,230 176,176" fill="#B83A3A" /><polygon points="206,230 278,230 206,176" fill="#F4E4CC" /><polygon points="308,230 380,230 380,176" fill="#5C4B8A" /></g>
        <g fill="#8A5632"><rect x="410" y="196" width="48" height="34" rx="6" /><rect x="470" y="196" width="40" height="34" rx="6" /></g>
        <g fill="#E3B04B"><rect x="100" y="270" width="60" height="50" rx="8" /><rect x="180" y="270" width="60" height="50" rx="8" /><rect x="260" y="270" width="60" height="50" rx="8" /></g>
        <rect x="340" y="276" width="160" height="44" rx="8" fill="#FFFDF8" />
        <path d="M356 298h128" stroke="#8A5632" strokeWidth="4" strokeLinecap="round" />
      </g>
    )
  },
  {
    id: 'window', title: 'Window seats', caption: 'The window seats fill up first on slow weekday afternoons.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#E3D3BA" />
        <rect y="330" width="600" height="70" fill="#B98A5B" />
        <rect x="120" y="40" width="360" height="240" rx="10" fill="#CFE3EA" stroke="#6B3F26" strokeWidth="12" />
        <path d="M300 40v240M120 160h360" stroke="#6B3F26" strokeWidth="10" />
        <rect x="100" y="280" width="400" height="16" rx="5" fill="#8A5632" />
        <g fill="#8A5632"><rect x="144" y="236" width="40" height="44" rx="6" /><rect x="412" y="236" width="40" height="44" rx="6" /></g>
        <g fill="#6E8F5A"><ellipse cx="164" cy="214" rx="12" ry="26" transform="rotate(-20 164 214)" /><ellipse cx="180" cy="210" rx="12" ry="26" transform="rotate(20 180 210)" /><ellipse cx="432" cy="214" rx="12" ry="26" transform="rotate(-20 432 214)" /><ellipse cx="448" cy="210" rx="12" ry="26" transform="rotate(20 448 210)" /></g>
        <ellipse cx="300" cy="320" rx="86" ry="14" fill="#6B3F26" />
        <rect x="292" y="320" width="16" height="60" fill="#3A2217" />
        <g fill="#FFFDF8"><rect x="258" y="298" width="24" height="20" rx="5" /><rect x="320" y="298" width="24" height="20" rx="5" /></g>
        <g fill="#C98B4E"><rect x="190" y="326" width="46" height="60" rx="8" /><rect x="364" y="326" width="46" height="60" rx="8" /></g>
      </g>
    )
  },
  {
    id: 'garden', title: 'Garden tables', caption: 'Garden tables are shaded until late afternoon.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#D6E6EA" />
        <rect y="230" width="600" height="170" fill="#9DB486" />
        <g fill="#5E8450"><circle cx="90" cy="140" r="70" /><circle cx="500" cy="130" r="80" /><circle cx="300" cy="110" r="56" /></g>
        <g fill="#6B3F26"><rect x="84" y="190" width="12" height="60" /><rect x="494" y="190" width="12" height="70" /><rect x="294" y="150" width="12" height="90" /></g>
        <g stroke="#E3D3BA" strokeWidth="6"><path d="M0 250h600M0 276h600" /><path d="M40 236v56M140 236v56M240 236v56M340 236v56M440 236v56M540 236v56" /></g>
        <g fill="#E7B84B"><circle cx="40" cy="44" r="6" /><circle cx="120" cy="60" r="6" /><circle cx="200" cy="44" r="6" /><circle cx="280" cy="60" r="6" /><circle cx="360" cy="44" r="6" /><circle cx="440" cy="60" r="6" /><circle cx="520" cy="44" r="6" /></g>
        <path d="M0 40q100 40 200 4t200 16 200-16" fill="none" stroke="#3A2217" strokeWidth="2" />
        <g><polygon points="130,270 210,270 170,232" fill="#C4553B" /><rect x="166" y="270" width="8" height="70" fill="#3A2217" /><ellipse cx="170" cy="346" rx="44" ry="10" fill="#8A5632" /></g>
        <g><polygon points="400,270 480,270 440,232" fill="#E7B84B" /><rect x="436" y="270" width="8" height="70" fill="#3A2217" /><ellipse cx="440" cy="346" rx="44" ry="10" fill="#8A5632" /></g>
      </g>
    )
  },
  {
    id: 'evening', title: 'Evening light', caption: 'After six the lamps come on and the room slows down.',
    draw: () => (
      <g>
        <rect width="600" height="400" fill="#2A1B12" />
        <rect x="60" y="40" width="190" height="150" rx="8" fill="#26324A" /><path d="M155 40v150M60 115h190" stroke="#6B3F26" strokeWidth="8" />
        <g fill="#F4E4CC"><circle cx="90" cy="64" r="2" /><circle cx="200" cy="80" r="2" /><circle cx="120" cy="150" r="2" /><circle cx="226" cy="150" r="2" /></g>
        <g fill="#E7B84B"><circle cx="360" cy="150" r="90" fillOpacity=".12" /><circle cx="360" cy="150" r="60" fillOpacity=".16" /><circle cx="360" cy="150" r="34" fillOpacity=".3" /><circle cx="360" cy="150" r="14" /></g>
        <g fill="#E7B84B"><circle cx="500" cy="120" r="50" fillOpacity=".14" /><circle cx="500" cy="120" r="10" /></g>
        <g stroke="#6B3F26" strokeWidth="3"><path d="M360 0v136M500 0v110" /></g>
        <rect x="40" y="250" width="520" height="100" rx="18" fill="#6B3F26" />
        <rect x="40" y="230" width="520" height="40" rx="16" fill="#8A5632" />
        <rect x="170" y="268" width="260" height="22" rx="6" fill="#3A2217" />
        <rect x="190" y="290" width="12" height="60" fill="#3A2217" /><rect x="398" y="290" width="12" height="60" fill="#3A2217" />
        <g fill="#FFFDF8"><rect x="230" y="246" width="26" height="22" rx="5" /><rect x="344" y="246" width="26" height="22" rx="5" /></g>
        <ellipse cx="300" cy="258" rx="14" ry="5" fill="#E7B84B" />
      </g>
    )
  }
];

export function Scene({ id, className }) {
  const s = SCENES.find((x) => x.id === id) || SCENES[0];
  return (
    <svg className={className} viewBox="0 0 600 400" role="img" aria-label={s.caption} preserveAspectRatio="xMidYMid slice">
      {s.draw()}
    </svg>
  );
}

export function HeroArt() {
  return (
    <svg viewBox="0 0 600 450" role="img" aria-label="A cappuccino with latte art next to a butter croissant" preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="450" fill="#E8D5BC" />
      <rect y="330" width="600" height="120" fill="#C9AD86" />
      <g fill="#6B3F26" fillOpacity=".12"><circle cx="470" cy="110" r="120" /><circle cx="110" cy="360" r="90" /></g>
      <g transform="translate(40 -26) scale(2.5)">{MENU_ART.cappuccino.draw()}</g>
      <g transform="translate(340 220) scale(1.2)">{MENU_ART.croissant.draw()}</g>
      <Beans items={[[80, 90, 20], [520, 70, -30], [560, 300, 40], [40, 300, -10], [320, 380, 25]]} />
    </svg>
  );
}

// Illustrated iced mocha with whipped cream, a chocolate splash and coffee beans.
const pileBeans = [
  [120, 520, -20, '#4a2a18'], [160, 536, 25, '#5a3322'], [205, 528, -35, '#3a2012'], [250, 540, 10, '#4a2a18'], [295, 530, 40, '#5a3322'],
  [340, 538, -15, '#3a2012'], [385, 522, 30, '#4a2a18'], [140, 500, 50, '#3a2012'], [335, 508, -45, '#5a3322'], [372, 498, 15, '#3a2012'],
  [90, 538, 15, '#5a3322'], [418, 536, -25, '#4a2a18'], [190, 506, -10, '#5a3322'], [300, 512, 20, '#4a2a18']
];
const flying = [[96, 188, 30], [140, 120, -20], [350, 64, 40], [412, 150, -30], [64, 260, 10], [440, 250, 55], [300, 30, -10]];

export function HeroDrink() {
  return (
    <svg viewBox="0 0 480 570" role="img" aria-label="An iced mocha topped with whipped cream, chocolate syrup splashing out, on a pile of coffee beans">
      {flying.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="13" ry="9" fill="#3a2012" /><path d="M-10 0c6-5 14 4 20 0" stroke="#7a5238" strokeWidth="2" fill="none" /></g>)}
      <g fill="#c98b4e"><polygon points="410,96 424,104 414,118" /><polygon points="104,70 116,80 102,88" /><polygon points="454,196 466,206 452,210" /></g>

      <path d="M128 214L150 490q2 16 18 16h144q16 0 18-16l22-276z" fill="#ffffff" fillOpacity=".4" stroke="#ffffff" strokeOpacity=".8" strokeWidth="3" />
      <path d="M140 262l14 226q1 10 14 10h144q13 0 14-10l14-226z" fill="#5a3322" />
      <path d="M142 290c46-24 90 30 176 0l-4 40c-86 30-130-24-172 4z" fill="#e9d3b4" />
      <path d="M146 352c50-22 92 24 168-2l-4 36c-76 24-118-20-160 0z" fill="#b97a47" />
      <path d="M150 414c44-18 80 18 158-4l-4 40c-70 20-110-14-150 4z" fill="#e9d3b4" fillOpacity=".85" />
      <path d="M150 262c20 10 40 30 24 70" fill="none" stroke="#3a2012" strokeWidth="9" strokeLinecap="round" />
      <path d="M150 232h180" stroke="#ffffff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />

      <ellipse cx="240" cy="214" rx="112" ry="28" fill="#f7eee2" />
      <ellipse cx="240" cy="176" rx="94" ry="26" fill="#fbf4ea" />
      <ellipse cx="240" cy="140" rx="76" ry="24" fill="#f7eee2" />
      <ellipse cx="240" cy="108" rx="54" ry="22" fill="#fbf4ea" />
      <path d="M222 92c4-18 12-28 18-40 6 12 14 22 18 40z" fill="#f7eee2" />
      <g fill="none" stroke="#e5d3b8" strokeWidth="4" strokeLinecap="round"><path d="M160 214c24 10 52 10 80 6" /><path d="M170 178c20 8 40 8 64 4" /><path d="M186 142c16 6 30 6 48 2" /></g>
      <g fill="#4a2a18"><circle cx="200" cy="100" r="3" /><circle cx="256" cy="116" r="3" /><circle cx="226" cy="140" r="3" /><circle cx="290" cy="170" r="3" /><circle cx="190" cy="180" r="3" /><circle cx="264" cy="206" r="3" /><circle cx="150" cy="212" r="3" /><circle cx="318" cy="208" r="3" /></g>
      <path d="M180 120c14 26 4 46 16 70M262 110c10 22 24 38 14 60" fill="none" stroke="#3a2012" strokeWidth="7" strokeLinecap="round" />

      <g fill="#4a2a18">
        <path d="M312 236C352 204 392 142 440 82c6-7 14 2 8 10-34 62-64 122-106 166z" />
        <path d="M168 224c-26-42-46-72-70-96-6-6 2-12 8-6 28 26 58 62 82 104z" fill="#5a3322" />
        <circle cx="452" cy="116" r="7" /><circle cx="426" cy="60" r="5" /><circle cx="86" cy="100" r="6" fill="#5a3322" /><circle cx="60" cy="150" r="4" fill="#5a3322" />
      </g>
      {pileBeans.map(([x, y, r, c], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="26" ry="17" fill={c} /><path d="M-20 0c10-9 26 9 40 0" stroke="#8a6a50" strokeWidth="3" fill="none" strokeLinecap="round" /></g>)}
    </svg>
  );
}

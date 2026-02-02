const customStyles = {
  layout: {
    page: `
      relative
      min-h-screen
      w-full
      bg-neutral-950
      text-white
      overflow-hidden
    `,
    centerPage: `
      relative
      min-h-screen
      w-full
      flex
      items-center
      justify-center
      bg-neutral-950
      text-white
    `,
  },

  background: {
    glowBlue: `
      absolute
      top-[-200px]
      left-[-200px]
      w-[520px]
      h-[520px]
      bg-blue-600/20
      rounded-full
      blur-[180px]
      animate-pulse
    `,

    glowPurple: `
      absolute
      bottom-[-200px]
      right-[-200px]
      w-[520px]
      h-[520px]
      bg-purple-600/20
      rounded-full
      blur-[180px]
      animate-pulse
    `,

    dot: `
      absolute
      w-[6px]
      h-[6px]
      bg-blue-400/30
      rounded-full
      blur-[1px]
      animate-pulse
    `,

    blob1: `
      absolute
      top-[-200px]
      left-[-160px]
      w-[420px]
      h-[420px]
      bg-blue-600/20
      rounded-full
      blur-[140px]
      animate-pulse
    `,

    blob2: `
      absolute
      bottom-[-200px]
      right-[-160px]
      w-[420px]
      h-[420px]
      bg-purple-600/20
      rounded-full
      blur-[140px]
      animate-pulse
    `,
  },

  navbar: {
    wrapper: `
      sticky
      top-0
      z-50
      border-b
      border-white/10
      bg-neutral-950/80
      backdrop-blur
    `,
    container: `
      max-w-7xl
      mx-auto
      px-6
      py-4
      flex
      justify-between
      items-center
    `,
    logo: `
      text-2xl
      font-extrabold
      cursor-pointer
    `,
    menu: `
      hidden
      md:flex
      gap-8
      text-sm
      text-gray-300
    `,
    menuItem: `
      hover:text-white
      cursor-pointer
      transition
    `,
    buttons: `
      flex
      gap-3
    `,
    loginBtn: `
      px-4
      py-2
      rounded-lg
      border
      border-white/20
      hover:bg-white/10
      transition
    `,
    registerBtn: `
      px-4
      py-2
      rounded-lg
      bg-blue-600
      hover:bg-blue-700
      transition
      shadow-md
    `,
  },

  hero: {
    section: `
      max-w-7xl
      mx-auto
      px-6
      py-20
      grid
      md:grid-cols-2
      gap-14
      items-center
    `,
    heading: `
      text-5xl
      font-extrabold
      leading-tight
    `,
    gradientText: `
      text-transparent
      bg-clip-text
      bg-gradient-to-r
      from-blue-400
      to-purple-500
    `,
    paragraph: `
      mt-6
      text-lg
      text-gray-400
      max-w-lg
    `,
  },

  input: {
    fieldWrapper: `relative w-full`,
    field: `w-full p-4 bg-neutral-800 border border-white/10 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition`,
    label: `absolute left-4 top-4 pointer-events-none text-gray-400 transition-all`,
  },

  link: {
    text: `text-blue-400 hover:underline`,
  },

  card: {
    glass: `
      bg-neutral-900/70
      border
      border-white/10
      rounded-2xl
      p-6
      shadow-xl
      backdrop-blur
    `,
    login: `w-[420px] bg-neutral-900/70 border border-white/10 rounded-2xl p-8 shadow-xl backdrop-blur`,
  },

  heading: {
    title: `text-2xl font-bold`,
  },

  button: {
    primary: `
      px-6
      py-3
      rounded-xl
      bg-blue-600
      hover:bg-blue-700
      transition
      font-semibold
    `,
    logout: `px-3 py-1 rounded bg-red-600 hover:bg-red-700 transition text-sm`,
  },

  effects: {
    fakeShadow: `absolute bottom-0 left-1/2 -translate-x-1/2 w-72 h-14 bg-black/40 blur-3xl rounded-full`,
  },
};

export default customStyles;

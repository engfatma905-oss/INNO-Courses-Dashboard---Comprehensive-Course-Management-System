// Navigation Items
export const NAV_ITEMS = [
  {
    title: 'الكورسات',
    href: '/courses',
    icon: 'BookOpen',
    children: [
      { title: 'جميع الكورسات', href: '/courses' },
      { title: 'التصنيفات', href: '/courses/categories' },
      { title: 'الوحدات', href: '/modules' },
      { title: 'الدروس', href: '/lessons' },
    ]
  },
  {
    title: 'الطلاب',
    href: '/students',
    icon: 'Users',
  },
  {
    title: 'الدورات (Cycles)',
    href: '/cycles',
    icon: 'BarChart3',
  },
  {
    title: 'الشات',
    href: '/chat',
    icon: 'MessageCircle',
  },
  {
    title: 'المدفوعات',
    href: '/payments',
    icon: 'CreditCard',
  },
  {
    title: 'المدرسين',
    href: '/instructors',
    icon: 'GraduationCap',
  },
  // {
  //   title: 'الإشعارات',
  //   href: '/notifications',
  //   icon: 'Bell',
  // },
  // {
  //   title: 'الإعدادات',
  //   href: '/settings',
  //   icon: 'Settings',
  // },
] as const;
